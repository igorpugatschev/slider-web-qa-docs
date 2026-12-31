#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const MANIFEST_PATH = path.join(
  "docs",
  "models",
  "state-machines",
  "state-machines.json",
);
const CANONICAL_STATUSES = new Set(["accepted", "needs-refresh"]);
const TEST_DESIGN_DISPOSITIONS = new Set([
  "AUTOMATED",
  "MANUAL",
  "TESTABILITY_GAP",
  "OUT_OF_SCOPE_WITH_REASON",
]);
const FLOW_ID = /^SM-[A-Z0-9]+(?:-[A-Z0-9]+)+$/;
const TRANSITION_ID = /^TR-[A-Z0-9]+(?:-[A-Z0-9]+)+$/;
const BASIS_GAP_ID = /^(?:AUTO-\d{3}[A-Z]?|TG-[A-Z0-9]+(?:-[A-Z0-9]+)+|GAP-[A-Z0-9]+(?:-[A-Z0-9]+)+)$/;
const DOCUMENTATION_CONSUMER_ID = /^DOCREL-[A-Z0-9]+(?:-[A-Z0-9]+)+$/;
const TASK_IDENTITY = /(?:^|[-_])(?:TASK-?|T-?)?\d{4,}(?:[-_.]|$)/i;

function compareIds(left, right) {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function values(value) {
  return Array.isArray(value) ? value : [];
}

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function fail(message) {
  throw new Error(message);
}

function markdownCell(value) {
  const rendered = Array.isArray(value) ? value.join("<br>") : String(value ?? "—");
  return rendered
    .replaceAll("|", "\\|")
    .replace(/\r?\n/g, "<br>");
}

function resolveRepositoryPath(root, repositoryPath) {
  const repositoryRoot = path.resolve(root);
  const resolved = path.resolve(repositoryRoot, repositoryPath);
  const relative = path.relative(repositoryRoot, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    fail(`path escapes repository root: ${repositoryPath}`);
  }
  return resolved;
}

function readManifest(root) {
  const manifestFile = resolveRepositoryPath(root, MANIFEST_PATH);
  try {
    return JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  } catch (error) {
    fail(`cannot read state-machine manifest: ${error.message}`);
  }
}

function readCanonicalGapIds(root) {
  const directory = resolveRepositoryPath(root, path.join("docs", "gaps"));
  if (!fs.existsSync(directory)) return new Set();
  const ids = new Set();
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const text = fs.readFileSync(path.join(directory, entry.name), "utf8");
    for (const match of text.matchAll(/\b(?:AUTO-\d{3}[A-Z]?|TG-[A-Z0-9]+(?:-[A-Z0-9]+)+|GAP-[A-Z0-9]+(?:-[A-Z0-9]+)+)\b/g)) {
      ids.add(match[0]);
    }
  }
  return ids;
}

function parseTransitionBehavior(puml, transitionId) {
  const transitionLine = puml
    .split(/\r?\n/)
    .find((line) => line.includes(`${transitionId}\\n`));
  const behavior = {
    trigger: "—",
    guard: "—",
    handler_store: "—",
    api: "—",
    persistence: "—",
    hydration_oracle: "—",
    error_race_cleanup: "—",
  };
  if (!transitionLine) return behavior;

  const fields = {};
  for (const part of transitionLine.split("\\n").slice(1)) {
    const separator = part.indexOf(":");
    if (separator === -1) continue;
    fields[part.slice(0, separator).trim()] = part.slice(separator + 1).trim();
  }

  behavior.trigger = fields.trigger || "—";
  behavior.guard = fields.guard || "—";
  behavior.handler_store = fields["handler/store"] || "—";
  behavior.api = fields.API || "—";
  behavior.persistence = fields.persistence || "—";
  behavior.hydration_oracle = [
    `hydration/render: ${fields["hydration/render"] || "—"}`,
    `oracle: ${fields.oracle || "—"}`,
  ].join("<br>");
  behavior.error_race_cleanup = fields["error/race/cleanup"] || "—";
  return behavior;
}

function validateManifest(root) {
  const manifest = readManifest(root);
  const canonicalGapIds = readCanonicalGapIds(root);
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    fail("state-machine manifest must be an object");
  }
  if (manifest.schema_version !== 1) {
    fail(`unsupported state-machine schema version: ${manifest.schema_version}`);
  }
  if (!nonEmptyString(manifest.generated_catalog)) {
    fail("state-machine manifest has no generated_catalog");
  }
  if (!Array.isArray(manifest.flows)) {
    fail("state-machine manifest flows must be an array");
  }

  const flowIds = new Set();
  const transitionIds = new Set();
  const documentationConsumers = values(manifest.documentation_consumers);
  const documentationConsumersById = new Map();
  for (const consumer of documentationConsumers) {
    if (!consumer || typeof consumer !== "object" || Array.isArray(consumer)) {
      fail("documentation consumer must be an object");
    }
    if (!DOCUMENTATION_CONSUMER_ID.test(consumer.id || "")) {
      fail(`invalid documentation consumer id: ${String(consumer.id)}`);
    }
    if (documentationConsumersById.has(consumer.id)) {
      fail(`duplicate documentation consumer id: ${consumer.id}`);
    }
    if (!TRANSITION_ID.test(consumer.transition_id || "")) {
      fail(`documentation consumer has invalid transition: ${consumer.id}`);
    }
    if (!new Set(["gap", "decision-required"]).has(consumer.consumer_type)) {
      fail(`documentation consumer has invalid type: ${consumer.id}`);
    }
    if (consumer.status !== "NEEDS_OWNER_DECISION") {
      fail(`documentation consumer must need owner decision: ${consumer.id}`);
    }
    if (!nonEmptyString(consumer.owner_role)) {
      fail(`documentation consumer has no owner role: ${consumer.id}`);
    }
    if (!TEST_DESIGN_DISPOSITIONS.has(consumer.preserved_disposition)) {
      fail(`documentation consumer has invalid preserved disposition: ${consumer.id}`);
    }
    if (!nonEmptyString(consumer.context)) {
      fail(`documentation consumer has no context: ${consumer.id}`);
    }
    documentationConsumersById.set(consumer.id, consumer);
  }
  const referencedDocumentationConsumers = new Set();
  let requirementOrphans = 0;
  let relationalOrphans = 0;
  const flows = [...manifest.flows].sort((left, right) =>
    compareIds(String(left?.id ?? ""), String(right?.id ?? "")),
  );

  for (const flow of flows) {
    if (!flow || typeof flow !== "object" || Array.isArray(flow)) {
      fail("state-machine flow must be an object");
    }
    if (!nonEmptyString(flow.id)) fail("state-machine flow has no id");
    if (!FLOW_ID.test(flow.id)) fail(`invalid flow id: ${flow.id}`);
    if (TASK_IDENTITY.test(flow.id)) {
      fail(`task identity in flow id: ${flow.id}`);
    }
    if (flowIds.has(flow.id)) fail(`duplicate flow id: ${flow.id}`);
    flowIds.add(flow.id);

    if (!CANONICAL_STATUSES.has(flow.status)) {
      fail(`unknown flow status: ${String(flow.status)}`);
    }
    if (
      flow.search_aliases !== undefined &&
      (!Array.isArray(flow.search_aliases) ||
        flow.search_aliases.some((alias) => !nonEmptyString(alias)))
    ) {
      fail(`flow has invalid search aliases: ${flow.id}`);
    }
    if (!nonEmptyString(flow.file) || !flow.file.endsWith(".puml")) {
      fail(`flow has invalid .puml file: ${String(flow.file)}`);
    }
    if (TASK_IDENTITY.test(flow.file)) {
      fail(`task identity in flow file: ${flow.file}`);
    }
    if (!Array.isArray(flow.transitions)) {
      fail(`flow transitions must be an array: ${flow.id}`);
    }
    if (
      flow.basis_gap_refs !== undefined &&
      (!Array.isArray(flow.basis_gap_refs) ||
        flow.basis_gap_refs.some((gapId) => !BASIS_GAP_ID.test(gapId)))
    ) {
      fail(`flow has invalid basis/backlog gap reference: ${flow.id}`);
    }
    for (const gapId of values(flow.basis_gap_refs)) {
      if (!canonicalGapIds.has(gapId)) {
        fail(`flow references unknown basis/backlog gap: ${flow.id}: ${gapId}`);
      }
    }

    for (const transition of flow.transitions) {
      if (!transition || typeof transition !== "object" || Array.isArray(transition)) {
        fail(`transition must be an object in flow: ${flow.id}`);
      }
      if (!nonEmptyString(transition.id)) {
        fail(`transition has no id in flow: ${flow.id}`);
      }
      if (!TRANSITION_ID.test(transition.id)) {
        fail(`invalid transition id: ${transition.id}`);
      }
      if (TASK_IDENTITY.test(transition.id)) {
        fail(`task identity in transition id: ${transition.id}`);
      }
      if (transitionIds.has(transition.id)) {
        fail(`duplicate transition id: ${transition.id}`);
      }
      transitionIds.add(transition.id);
      if (
        transition.status !== undefined &&
        !CANONICAL_STATUSES.has(transition.status)
      ) {
        fail(`unknown transition status: ${String(transition.status)}`);
      }
      if (
        transition.basis_gap_refs !== undefined &&
        (!Array.isArray(transition.basis_gap_refs) ||
          transition.basis_gap_refs.some((gapId) => !BASIS_GAP_ID.test(gapId)))
      ) {
        fail(`transition has invalid basis/backlog gap reference: ${transition.id}`);
      }
      for (const gapId of values(transition.basis_gap_refs)) {
        if (!canonicalGapIds.has(gapId)) {
          fail(`transition references unknown basis/backlog gap: ${transition.id}: ${gapId}`);
        }
      }
      if (!values(transition.requirements).some(nonEmptyString)) {
        requirementOrphans += 1;
      }
      for (const consumerId of values(transition.documentation_consumer_refs)) {
        if (!DOCUMENTATION_CONSUMER_ID.test(consumerId)) {
          fail(`transition has invalid documentation consumer reference: ${transition.id}`);
        }
        const consumer = documentationConsumersById.get(consumerId);
        if (!consumer) {
          fail(`transition references unknown documentation consumer: ${transition.id}: ${consumerId}`);
        }
        if (consumer.transition_id !== transition.id) {
          fail(`documentation consumer transition mismatch: ${consumerId}`);
        }
        if (consumer.preserved_disposition !== transition.disposition) {
          fail(`documentation consumer disposition mismatch: ${consumerId}`);
        }
        if (referencedDocumentationConsumers.has(consumerId)) {
          fail(`documentation consumer referenced more than once: ${consumerId}`);
        }
        referencedDocumentationConsumers.add(consumerId);
      }
      const hasRelationalConsumer = [
        transition.requirements,
        transition.test_cases,
        transition.automation_nodes,
        transition.basis_gap_refs,
        transition.documentation_consumer_refs,
      ].some((references) => values(references).some(nonEmptyString));
      if (!hasRelationalConsumer) relationalOrphans += 1;
      if (transition.status === "accepted") {
        if (!values(transition.requirements).some(nonEmptyString)) {
          fail(`accepted transition has no requirement: ${transition.id}`);
        }
        if (!nonEmptyString(transition.disposition)) {
          fail(`accepted transition has no disposition: ${transition.id}`);
        }
        if (!TEST_DESIGN_DISPOSITIONS.has(transition.disposition)) {
          fail(
            `accepted transition has invalid disposition: ${transition.id}: ${transition.disposition}`,
          );
        }
      }
    }
  }

  for (const consumerId of documentationConsumersById.keys()) {
    if (!referencedDocumentationConsumers.has(consumerId)) {
      fail(`unreferenced documentation consumer: ${consumerId}`);
    }
  }
  if (relationalOrphans !== 0) {
    fail(`state-machine relational orphans: ${relationalOrphans}`);
  }

  for (const flow of flows) {
    const pumlFile = resolveRepositoryPath(
      root,
      path.join("docs", "models", "state-machines", flow.file),
    );
    if (!fs.existsSync(pumlFile)) fail(`missing .puml: ${flow.file}`);
    const puml = fs.readFileSync(pumlFile, "utf8");
    if (!puml.includes("@startuml")) fail(`.puml has no @startuml: ${flow.file}`);
    if (!puml.includes(flow.id)) fail(`.puml has no flow id: ${flow.id}`);
    for (const transition of flow.transitions) {
      if (!puml.includes(transition.id)) {
        fail(`transition id not found in .puml: ${transition.id}`);
      }
      transition.behavior = parseTransitionBehavior(puml, transition.id);
    }
  }

  return {
    manifest,
    flows,
    stats: {
      transitions: transitionIds.size,
      requirementOrphans,
      documentationConsumers: documentationConsumersById.size,
      relationalOrphans,
    },
  };
}

function markdownTable(headers, rows) {
  const header = `| ${headers.map(markdownCell).join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  return [
    header,
    divider,
    ...rows.map((row) => `| ${row.map(markdownCell).join(" | ")} |`),
  ].join("\n");
}

function renderCatalog(manifest) {
  const flows = values(manifest?.flows)
    .slice()
    .sort((left, right) => compareIds(left.id, right.id));
  const layerRows = [];
  const endpointRows = [];
  const requirementRows = [];
  const testCaseRows = [];
  const automationRows = [];
  const flowRows = [];
  const transitionRows = [];
  const manualGapRows = [];
  const basisGapRows = [];
  const documentationConsumerRows = [];
  const searchAliasRows = [];
  const navigationRows = [];

  for (const flow of flows) {
    const transitions = values(flow.transitions)
      .slice()
      .sort((left, right) => compareIds(left.id, right.id));
    const sourceSha = Object.entries(flow.source_sha ?? {})
      .sort(([left], [right]) => compareIds(left, right))
      .map(([repository, sha]) => `${repository}@${sha}`);
    navigationRows.push([
      flow.id,
      flow.title,
      flow.file,
      values(flow.search_aliases).slice().sort(compareIds),
    ]);
    flowRows.push([
      flow.id,
      flow.title,
      flow.status,
      flow.file,
      values(flow.source_repositories).slice().sort(compareIds),
      sourceSha,
      flow.runtime_baseline,
      flow.last_verified,
      values(flow.manual_gaps).slice().sort(compareIds),
    ]);
    for (const layer of values(flow.functional_layers).slice().sort(compareIds)) {
      layerRows.push([flow.id, layer]);
    }
    for (const alias of values(flow.search_aliases).slice().sort(compareIds)) {
      searchAliasRows.push([flow.id, alias]);
    }
    for (const gap of values(flow.manual_gaps).slice().sort(compareIds)) {
      manualGapRows.push([flow.id, gap]);
    }
    for (const gapId of values(flow.basis_gap_refs).slice().sort(compareIds)) {
      basisGapRows.push([flow.id, "", gapId]);
    }
    for (const endpoint of values(flow.endpoints).slice().sort(compareIds)) {
      endpointRows.push([flow.id, "", endpoint]);
    }
    for (const requirement of values(flow.requirements).slice().sort(compareIds)) {
      requirementRows.push([flow.id, "", requirement]);
    }
    for (const testCase of values(flow.test_cases).slice().sort(compareIds)) {
      testCaseRows.push([flow.id, "", testCase]);
    }
    for (const node of values(flow.automation_nodes).slice().sort(compareIds)) {
      automationRows.push([flow.id, "", node]);
    }
    for (const transition of transitions) {
      const behavior = transition.behavior ?? {};
      transitionRows.push([
        flow.id,
        transition.id,
        transition.status ?? flow.status,
        transition.disposition ?? "—",
        behavior.trigger ?? "—",
        behavior.guard ?? "—",
        behavior.handler_store ?? "—",
        behavior.api ?? transition.endpoint ?? "—",
        behavior.persistence ?? "—",
        behavior.hydration_oracle ?? "—",
        behavior.error_race_cleanup ?? "—",
      ]);
      if (nonEmptyString(transition.endpoint)) {
        endpointRows.push([flow.id, transition.id, transition.endpoint]);
      }
      for (const requirement of values(transition.requirements).slice().sort(compareIds)) {
        requirementRows.push([flow.id, transition.id, requirement]);
      }
      for (const testCase of values(transition.test_cases).slice().sort(compareIds)) {
        testCaseRows.push([flow.id, transition.id, testCase]);
      }
      for (const node of values(transition.automation_nodes).slice().sort(compareIds)) {
        automationRows.push([flow.id, transition.id, node]);
      }
      for (const gapId of values(transition.basis_gap_refs).slice().sort(compareIds)) {
        basisGapRows.push([flow.id, transition.id, gapId]);
      }
      for (const consumerId of values(transition.documentation_consumer_refs).slice().sort(compareIds)) {
        documentationConsumerRows.push([flow.id, transition.id, consumerId]);
      }
    }
  }

  const sections = [
    [
      "Flows",
      [
        "Flow",
        "Title",
        "Status",
        "File",
        "Source repositories",
        "Source SHA",
        "Runtime baseline",
        "Last verified",
        "Manual gaps",
      ],
      flowRows,
    ],
    [
      "Transitions",
      [
        "Flow",
        "Transition",
        "Status",
        "Disposition",
        "Trigger",
        "Guard",
        "Handler/store",
        "API",
        "Persistence",
        "Hydration/oracle",
        "Error/race/cleanup",
      ],
      transitionRows,
    ],
    ["Functional layers", ["Flow", "Functional layer"], layerRows],
    ["Search aliases", ["Flow", "Alias / keyword"], searchAliasRows],
    ["Endpoints", ["Flow", "Transition", "Endpoint"], endpointRows],
    ["Requirements", ["Flow", "Transition", "Requirement"], requirementRows],
    ["Test cases", ["Flow", "Transition", "Test case"], testCaseRows],
    ["Automation nodes", ["Flow", "Transition", "Automation node"], automationRows],
    ["Manual gaps", ["Flow", "Manual gap"], manualGapRows],
    ["Basis/backlog gap references", ["Flow", "Transition", "Gap ID"], basisGapRows],
    ["Documentation consumers", ["Flow", "Transition", "Consumer ID"], documentationConsumerRows],
  ];

  return [
    "# Каталог state machines",
    "",
    "```yaml",
    "document_kind: generated",
    "freshness_status: current",
    "freshness_provenance: deterministic render of validated state-machine manifest",
    "owner_role: QA/SDET State-Machine Owner",
    "reviewer_role: Independent QA/SDET Reviewer",
    "review_due: NEEDS_OWNER_DECISION",
    "generated_from: docs/models/state-machines/state-machines.json",
    "```",
    "",
    "## Navigation index",
    "",
    markdownTable(["Flow", "Title", "File", "Exact search aliases"], navigationRows),
    "",
    ...sections.flatMap(([title, headers, rows]) => [
      `## ${title}`,
      "",
      markdownTable(headers, rows),
      "",
    ]),
  ].join("\n");
}

function usage() {
  return [
    "Usage:",
    "  node scripts/state-machine-catalog.js --check",
    "  node scripts/state-machine-catalog.js --write-catalog",
  ].join("\n");
}

function runCli(args, root) {
  if (args.length !== 1 || !["--check", "--write-catalog"].includes(args[0])) {
    console.error(usage());
    return 2;
  }

  try {
    const { manifest } = validateManifest(root);
    const catalogFile = resolveRepositoryPath(root, manifest.generated_catalog);
    const expected = renderCatalog(manifest);

    if (args[0] === "--check") {
      let actual;
      try {
        actual = fs.readFileSync(catalogFile, "utf8");
      } catch (error) {
        fail(`cannot read generated catalog: ${error.message}`);
      }
      if (actual !== expected) {
        fail(`generated catalog is stale: ${manifest.generated_catalog}`);
      }
      return 0;
    }

    fs.mkdirSync(path.dirname(catalogFile), { recursive: true });
    fs.writeFileSync(catalogFile, expected, "utf8");
    return 0;
  } catch (error) {
    console.error(`state-machine-catalog: ${error.message}`);
    return 1;
  }
}

module.exports = {
  renderCatalog,
  validateManifest,
};

if (require.main === module) {
  process.exitCode = runCli(process.argv.slice(2), process.cwd());
}
