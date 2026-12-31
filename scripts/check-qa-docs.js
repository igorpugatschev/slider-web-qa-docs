#!/usr/bin/env node

const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const {
  validateKnowledgeLedgers,
} = require("./qa-knowledge-ledger.js");
const {
  validateKnowledgeRetrievalContract,
} = require("./qa-knowledge-retrieval.js");
const {
  renderCatalog,
  validateManifest,
} = require("./state-machine-catalog.js");
const {
  validateBugReproductionLedger,
} = require("./bug-reproduction-ledger.js");
const { validateFile: validateBaselineRenewalLedgerFile } = require("./baseline-renewal-ledger.js");
const { validateFile: validateR1AcceptanceFile } = require("./r1-acceptance-reconciliation.js");
const { validateFile: validateEfAuth001OracleFile } = require("./ef-auth-001-oracle-acceptance.js");
const { validateFile: validateEfAuth001Exact2ExecutionFile } = require("./ef-auth-001-exact2-execution-reconciliation.js");
const { validateFile: validateEfAuth002Exact3ExecutionFile } = require("./ef-auth-002-exact3-execution-reconciliation.js");
const { validateFile: validateEfAuth003CurrentSurfaceFile } = require("./ef-auth-003-current-surface-reconciliation.js");
const { validateFile: validateEfAuth004CurrentSurfaceFile } = require("./ef-auth-004-current-surface-reconciliation.js");
const { validateFile: validateEfErr002CurrentSurfaceFile } = require("./ef-err-002-current-surface-reconciliation.js");
const { validateFile: validateEfErr003CurrentSurfaceFile } = require("./ef-err-003-current-surface-reconciliation.js");
const { validateFile: validateEfErr004CurrentSurfaceFile } = require("./ef-err-004-current-surface-reconciliation.js");
const { validateFile: validateEfErr005CurrentSurfaceFile } = require("./ef-err-005-current-surface-reconciliation.js");
const { validateFile: validateEfHyd002CurrentSurfaceFile } = require("./ef-hyd-002-current-surface-reconciliation.js");
const { validateFile: validateProductRequirementAcceptanceFile } = require("./product-requirement-acceptance.js");

const REQUIRED_TEXT_BLOCK_ROWS = new Map([
  ["MAN-EDITOR-TEXT-UNDO-HEADER-001", "REQ-EDITOR-TEXT-UNDO-HEADER-001"],
  ["MAN-EDITOR-TEXT-UNDO-KEYBOARD-001", "REQ-EDITOR-TEXT-UNDO-KEYBOARD-001"],
  ["MAN-EDITOR-TEXT-EDIT-PERSISTENCE-001", "REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001"],
  ["MAN-EDITOR-TEXT-RELOAD-PERSISTENCE-001", "REQ-EDITOR-TEXT-RELOAD-PERSISTENCE-001"],
]);

const TEXT_BLOCK_DOCS = {
  basis: "docs/test-basis/product-test-basis.md",
  checklist: "docs/checklists/functional-checklist.md",
  cases: "docs/test-cases/test-cases-and-data.md",
  coverage: "docs/traceability/coverage-matrix.md",
  provenance: "docs/traceability/requirement-provenance.md",
};

const ALLOWED_FRESHNESS_STATUSES = new Set([
  "current",
  "accepted",
  "non-current",
  "needs-decision",
]);

const REQUIRED_OWNERSHIP_METADATA = [
  "owner_role",
  "reviewer_role",
  "review_due",
];

const NAVIGATION_ONLY_DOCUMENTS = new Set([
  "docs/checklists/README.md",
  "docs/gaps/README.md",
  "docs/onboarding/README.md",
  "docs/qa-strategy/README.md",
  "docs/test-basis/README.md",
  "docs/test-cases/README.md",
  "docs/traceability/README.md",
]);

const GENERATED_DOCUMENTS = new Set([
  "docs/models/state-machines/catalog.md",
]);

const FORBIDDEN_LEGACY_FILENAMES = [
  ["QA", "Functional", "Checklist.md"].join("_"),
  ["QA", "Regression", "Checklist.md"].join("_"),
  ["QA", "Test", "Cases", "And", "Data.md"].join("_"),
  ["TRACEABILITY", "MATRIX.md"].join("_"),
];

function walkFiles(directory, predicate = () => true) {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(entryPath, predicate));
    else if (predicate(entryPath)) files.push(entryPath);
  }
  return files;
}

function buildLegacyReconciliationInventory(root) {
  const paths = ["docs/knowledge", "scripts"]
    .flatMap((directory) => walkFiles(path.join(root, directory), (file) => {
      const relative = path.relative(root, file).split(path.sep).join("/");
      return /(?:reconcil|acceptance)/.test(relative)
        && /\.(?:json|m?js)$/.test(relative);
    }))
    .map((file) => path.relative(root, file).split(path.sep).join("/"))
    .sort();
  const groups = new Map();
  for (const file of paths) {
    const base = path.basename(file).replace(
      /\.schema\.json$|\.test\.(?:m?js)$|\.(?:m?js|json)$/,
      "",
    );
    if (!groups.has(base)) groups.set(base, []);
    groups.get(base).push(file);
  }
  const completePackageCount = [...groups.values()].filter((files) =>
    files.some((file) => /^scripts\/(?!tests\/).+\.(?:m?js)$/.test(file))
      && files.some((file) => file.startsWith("scripts/tests/"))
      && files.some((file) => file.startsWith("docs/knowledge/")
        && file.endsWith(".json") && !file.endsWith(".schema.json"))
      && files.some((file) => file.endsWith(".schema.json")),
  ).length;
  return {
    file_count: paths.length,
    group_count: groups.size,
    complete_package_count: completePackageCount,
    paths_sha256: crypto
      .createHash("sha256")
      .update(`${paths.join("\n")}\n`)
      .digest("hex"),
  };
}

function validateLegacyReconciliationInventory(root) {
  const contractPath = path.join(
    root,
    "contracts/legacy-reconciliation-inventory.json",
  );
  const actual = buildLegacyReconciliationInventory(root);
  if (!fs.existsSync(contractPath)) {
    return {
      errors: actual.file_count === 0
        ? []
        : ["legacy reconciliation files require a frozen inventory contract"],
      stats: actual,
    };
  }
  const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
  const expected = contract.inventory;
  const errors = [];
  if (contract.schema_version !== 1
      || contract.policy !== "frozen_compatibility_layer"
      || contract.new_task_specific_packages_allowed !== false) {
    errors.push("inventory policy must freeze new task-specific packages");
  }
  if (!expected
      || Object.keys(actual).some((field) => actual[field] !== expected[field])) {
    errors.push(
      `inventory drift: expected=${JSON.stringify(expected)} actual=${JSON.stringify(actual)}`,
    );
  }
  const migration = contract.canonical_migration;
  if (migration?.unique_stable_ids !== 233
      || migration?.present_in_canonical_ledgers !== 40
      || migration?.not_yet_classified_in_canonical_ledgers !== 193
      || migration.unique_stable_ids - migration.present_in_canonical_ledgers
        !== migration.not_yet_classified_in_canonical_ledgers
      || migration?.deletion_allowed !== false) {
    errors.push(
      "legacy migration must retain the audited 233/40/193 partition and block deletion",
    );
  }
  return { errors, stats: actual };
}

function parseCollectOutput(output) {
  return output
    .replace(/\x1b\[[0-9;]*m/g, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^(?:tests|framework_tests)\/.*::/.test(line));
}

function isExecutable(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function resolveRepositoryPython(sliderAutotestsPath) {
  const candidates = [path.join(sliderAutotestsPath, ".venv", "bin", "python")];
  // Windows: venv-раскладка другая (Scriptspython.exe) — см. ENVIRONMENT.md qa-pc.
  const windowsPython = path.join(sliderAutotestsPath, ".venv", "Scripts", "python.exe");
  if (!candidates.includes(windowsPython)) candidates.push(windowsPython);
  for (const candidate of candidates) {
    if (isExecutable(candidate)) return candidate;
  }

  const gitCommonDir = spawnSync(
    "git",
    [
      "-C",
      sliderAutotestsPath,
      "rev-parse",
      "--path-format=absolute",
      "--git-common-dir",
    ],
    { encoding: "utf8" },
  );
  if (gitCommonDir.status === 0 && gitCommonDir.stdout.trim()) {
    const mainCheckout = path.dirname(gitCommonDir.stdout.trim());
    const sharedPython = path.join(mainCheckout, ".venv", "bin", "python");
    if (!candidates.includes(sharedPython)) candidates.push(sharedPython);
    if (isExecutable(sharedPython)) return sharedPython;
  }

  throw new Error(
    `VENV BLOCKED: не найден исполняемый repository Python; проверены ${candidates.join(", ")}`,
  );
}

function collectFromSliderAutotests(sliderAutotestsPath) {
  const python = resolveRepositoryPython(sliderAutotestsPath);
  const result = spawnSync(
    python,
    // -X utf8: режим UTF-8 (PEP 540) — без него pytest на Windows читает
    // исходники в локали cp1251 и падает на не-ASCII каталогах.
    ["-X", "utf8", "-m", "pytest", "framework_tests", "tests", "--collect-only", "-q"],
    { cwd: sliderAutotestsPath, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (result.status !== 0) {
    throw new Error(
      `COLLECT BLOCKED: pytest завершился с кодом ${result.status}\n${result.stderr}`,
    );
  }
  return parseCollectOutput(result.stdout);
}

function yamlScalar(value) {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseTargetedProfiles(text) {
  const profiles = new Map();
  let currentProfile = null;
  let inSelectors = false;

  for (const line of text.split(/\r?\n/)) {
    const profileMatch = line.match(/^\s{2}-\s+id:\s*(.+?)\s*$/);
    if (profileMatch) {
      currentProfile = yamlScalar(profileMatch[1]);
      profiles.set(currentProfile, []);
      inSelectors = false;
      continue;
    }
    if (!currentProfile) continue;
    if (/^\s{4}selectors:\s*$/.test(line)) {
      inSelectors = true;
      continue;
    }
    if (/^\s{4}\S/.test(line)) inSelectors = false;
    const selectorMatch = inSelectors && line.match(/^\s{6}-\s+(.+?)\s*$/);
    if (selectorMatch) profiles.get(currentProfile).push(yamlScalar(selectorMatch[1]));
  }

  return profiles;
}

function parseLayerRules(text) {
  const rules = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const selectorMatch = line.match(/^\s*-\s+selector:\s*(.+?)\s*$/);
    if (selectorMatch) {
      if (current) rules.push(current);
      current = { selector: yamlScalar(selectorMatch[1]), layer: null };
      continue;
    }
    const layerMatch = current && line.match(/^\s+layer:\s*(.+?)\s*$/);
    if (layerMatch) current.layer = yamlScalar(layerMatch[1]);
  }
  if (current) rules.push(current);
  return rules;
}

function selectorMatches(nodeid, selector) {
  if (nodeid === selector) return true;
  if (selector.includes("[")) return false;
  return nodeid.startsWith(`${selector}::`) || nodeid.startsWith(`${selector}[`);
}

function loadSliderAutotestsEvidence(sliderAutotestsPath, collectNodes) {
  const profilesPath = path.join(sliderAutotestsPath, "config", "targeted_profiles.yaml");
  const layersPath = path.join(sliderAutotestsPath, "config", "test_layers.yaml");
  for (const requiredPath of [profilesPath, layersPath]) {
    if (!fs.existsSync(requiredPath)) {
      throw new Error(`SLIDER AUTOTESTS CONFIG BLOCKED: не найден ${requiredPath}`);
    }
  }

  const profileSelectors = parseTargetedProfiles(fs.readFileSync(profilesPath, "utf8"));
  const layerRules = parseLayerRules(fs.readFileSync(layersPath, "utf8"));
  const profileNodes = new Map();
  for (const [profile, selectors] of profileSelectors) {
    const resolved = new Set();
    for (const selector of selectors) {
      const matches = collectNodes.filter((node) => selectorMatches(node, selector));
      if (!matches.length) {
        throw new Error(
          `PROFILE BLOCKED: ${profile} selector ${selector} не разрешается в collect evidence`,
        );
      }
      for (const node of matches) resolved.add(node);
    }
    profileNodes.set(profile, resolved);
  }

  const nodeLayers = new Map();
  for (const node of collectNodes) {
    const matches = layerRules.filter(
      (rule) => rule.layer && selectorMatches(node, rule.selector),
    );
    if (!matches.length) continue;
    const longest = Math.max(...matches.map((rule) => rule.selector.length));
    const mostSpecific = matches.filter((rule) => rule.selector.length === longest);
    if (mostSpecific.length !== 1) {
      throw new Error(`LAYER BLOCKED: неоднозначный lifecycle layer для ${node}`);
    }
    nodeLayers.set(node, mostSpecific[0].layer);
  }

  return { profileNodes, nodeLayers };
}

function lineNumber(text, offset) {
  return text.slice(0, offset).split("\n").length;
}

function relative(root, file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function parseMetadataBlock(text) {
  const match = text.match(/^# .*?\n\n```yaml\n([\s\S]*?)\n```/);
  if (!match) return null;
  const metadata = new Map();
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-z_]+):\s*(.*?)\s*$/);
    if (field) metadata.set(field[1], yamlScalar(field[2]));
  }
  return metadata;
}

function resolveNodeReference(reference, nodeSet) {
  if (!/^(?:tests|framework_tests)\//.test(reference) || !reference.includes(".py::")) return null;
  return nodeSet.has(reference) ? reference : null;
}

function parseTraceabilityRows(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!/^\|\s*REQ-EDITOR-TEXT-/.test(line)) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim().replace(/^`|`$/g, ""));
    if (cells.length === 8) {
      rows.push({
        requirement: cells[0],
        scenario: cells[1],
        checklist: cells[2],
        manual: cells[3],
        testCase: cells[4],
        node: cells[5],
        profile: cells[6],
        layer: cells[7],
      });
    }
  }
  return rows;
}

function parseConfirmedGapRows(text) {
  const rows = [];
  const lines = text.split(/\r?\n/);
  let inSection = false;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === "## Подтверждённые пробелы") {
      inSection = true;
      continue;
    }
    if (inSection && /^##\s+/.test(line)) break;
    if (!inSection || !/^\|/.test(line) || /^\|\s*(?:Пробел|-)/.test(line)) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    rows.push({ line: index + 1, cells });
  }
  return rows;
}

function runStateMachineChecks(root) {
  const errors = [];
  const add = (code, file, line, message) =>
    errors.push({ code, file, line, message });
  const manifestRel = "docs/models/state-machines/state-machines.json";

  let manifest;
  let flows;
  let stats;
  try {
    ({ manifest, flows, stats } = validateManifest(root));
  } catch (error) {
    add("STATE_MACHINE_MANIFEST", manifestRel, 1, error.message);
    return { errors, stats: null };
  }

  const catalogFile = path.resolve(root, manifest.generated_catalog);
  const catalogRel = relative(root, catalogFile);
  if (catalogRel.startsWith("..") || path.isAbsolute(catalogRel)) {
    add("STATE_MACHINE_MANIFEST", manifestRel, 1, "generated catalog escapes repository root");
  } else {
    let actualCatalog;
    try {
      actualCatalog = fs.readFileSync(catalogFile, "utf8");
    } catch (error) {
      add("STATE_MACHINE_CATALOG", catalogRel, 1, `cannot read catalog: ${error.message}`);
    }
    if (actualCatalog !== undefined && actualCatalog !== renderCatalog(manifest)) {
      add(
        "STATE_MACHINE_CATALOG_STALE",
        catalogRel,
        1,
        `state-machine catalog is stale: ${manifest.generated_catalog}`,
      );
    }
  }

  const pumlFiles = flows.map((flow) =>
    path.join("docs", "models", "state-machines", flow.file),
  );
  // Portable Java/JAR не требуют shell или .cmd-wrapper на Windows.
  const plantUml = spawnSync(
    process.env.PLANTUML_JAR ? (process.env.PLANTUML_JAVA || "java") : "plantuml",
    [...(process.env.PLANTUML_JAR ? ["-jar", process.env.PLANTUML_JAR] : []), "-checkonly", ...pumlFiles], {
    cwd: root,
    encoding: "utf8",
  });
  if (plantUml.error?.code === "ENOENT") {
    add(
      "PLANTUML_TOOLING_BLOCKED",
      manifestRel,
      1,
      "PLANTUML TOOLING BLOCKED: бинарник plantuml не найден в PATH",
    );
  } else if (plantUml.error) {
    add(
      "PLANTUML_TOOLING_BLOCKED",
      manifestRel,
      1,
      `PLANTUML TOOLING BLOCKED: ${plantUml.error.message}`,
    );
  } else if (plantUml.status !== 0) {
    add(
      "PLANTUML_SYNTAX",
      manifestRel,
      1,
      `PlantUML syntax check failed (exit ${plantUml.status}): ${(plantUml.stderr || plantUml.stdout).trim()}`,
    );
  }

  return { errors, stats };
}

function runChecks({ root, collectNodes, profileNodes = new Map(), nodeLayers = new Map() }) {
  const errors = [];
  const add = (code, file, line, message) =>
    errors.push({ code, file, line, message });
  const nodeSet = new Set(collectNodes);
  const markdownFiles = walkFiles(root, (file) => file.endsWith(".md"));
  const activeMarkdown = markdownFiles.filter(
    (file) => !relative(root, file).startsWith("docs/archive/"),
  );
  const activeTexts = new Map(
    activeMarkdown.map((file) => [file, fs.readFileSync(file, "utf8")]),
  );
  const activeScriptTexts = new Map(
    walkFiles(path.join(root, "scripts"), (file) => /\.(?:js|md)$/.test(file))
      .map((file) => [file, fs.readFileSync(file, "utf8")]),
  );
  const testCaseIds = new Set();
  for (const text of activeTexts.values()) {
    for (const match of text.matchAll(/\bTC-[A-Z0-9]+(?:-[A-Z0-9]+)+\b/g)) {
      testCaseIds.add(match[0]);
    }
  }
  let confirmedGaps = 0;
  let nonCurrentReferences = 0;

  for (const [file, text] of [...activeTexts, ...activeScriptTexts]) {
    const rel = relative(root, file);
    for (const legacyFilename of FORBIDDEN_LEGACY_FILENAMES) {
      const offset = text.indexOf(legacyFilename);
      if (offset !== -1) {
        add(
          "FORBIDDEN_LEGACY_FILENAME",
          rel,
          lineNumber(text, offset),
          legacyFilename,
        );
      }
    }
  }

  for (const [file, text] of activeTexts) {
    const rel = relative(root, file);
    const metadata = parseMetadataBlock(text);
    if (!metadata) {
      add("MISSING_METADATA_BLOCK", rel, 1, "нет обязательного YAML metadata block");
    } else {
      for (const field of [
        "freshness_status",
        "freshness_provenance",
        ...REQUIRED_OWNERSHIP_METADATA,
      ]) {
        if (!metadata.get(field)) {
          add("DOCUMENT_METADATA", rel, 1, `не заполнено поле ${field}`);
        }
      }
      const freshnessStatus = metadata.get("freshness_status");
      if (!ALLOWED_FRESHNESS_STATUSES.has(freshnessStatus)) {
        add(
          "FRESHNESS_STATUS",
          rel,
          1,
          `недопустимый freshness_status: ${freshnessStatus}`,
        );
      }
      for (const field of REQUIRED_OWNERSHIP_METADATA) {
        if (!metadata.get(field)) {
          add("OWNERSHIP_METADATA", rel, 1, `не заполнено поле ${field}`);
        }
      }
      if (NAVIGATION_ONLY_DOCUMENTS.has(rel)) {
        if (metadata.get("document_kind") !== "navigation") {
          add("DOCUMENT_KIND", rel, 1, "navigation-only документ должен иметь document_kind: navigation");
        }
      } else if (GENERATED_DOCUMENTS.has(rel)) {
        if (metadata.get("document_kind") !== "generated" || !metadata.get("generated_from")) {
          add("DOCUMENT_KIND", rel, 1, "generated документ должен иметь document_kind: generated и generated_from");
        }
      } else {
        for (const field of ["source", "last_verified"]) {
          if (!metadata.get(field)) {
            add("FRESHNESS_PROVENANCE", rel, 1, `material документ не содержит ${field}`);
          }
        }
      }
      if (
        metadata.get("review_due") !== "NEEDS_OWNER_DECISION" &&
        !/^\d{4}-\d{2}-\d{2}$/.test(metadata.get("review_due") || "")
      ) {
        add(
          "REVIEW_DUE",
          rel,
          1,
          "review_due должен быть YYYY-MM-DD или NEEDS_OWNER_DECISION",
        );
      }
    }
    const reportName = /(?:^|\/)(?:task-[^/]+|active-acceptance-candidates\.md|[^/]*(?:report|audit)-\d{4}-\d{2}-\d{2}[^/]*)$/i;
    if (reportName.test(rel)) {
      add("RAW_REPORT", rel, 1, "В активной базе найден task/report/candidate artifact");
    }

    for (const match of text.matchAll(/\/private\/tmp\S*|\/Users\/[^\s`|)]*\/Downloads\S*/g)) {
      add("RAW_LOCAL_PATH", rel, lineNumber(text, match.index), match[0]);
    }

    for (const match of text.matchAll(/\b(?:REQ|SCN|CHK|MAN|TC)-(?:TASK-)?\d{4,}(?:-[A-Z0-9-]+)?\b/g)) {
      add("TASK_CENTRIC_ID", rel, lineNumber(text, match.index), match[0]);
    }

    for (const match of text.matchAll(/MAN-24182-|tests\/(?:ui\/)?test_task_\d+|test_fonts_upload_(?:ttf|otf)/g)) {
      add("OLD_ID", rel, lineNumber(text, match.index), match[0]);
    }

    for (const match of text.matchAll(/24182/g)) {
      const line = lineNumber(text, match.index);
      const sourceLine = text.split(/\r?\n/)[line - 1] || "";
      const structured =
        rel === TEXT_BLOCK_DOCS.provenance &&
        /^\|.*REQ-EDITOR-TEXT-.*\|\s*Bitrix 24182\s*\|/.test(sourceLine);
      if (!structured) {
        add("UNSTRUCTURED_PROVENANCE", rel, line, "24182 вне structured provenance");
      }
    }

    for (const match of text.matchAll(/`([^`\n]*\.py::[^`\n]+)`/g)) {
      const reference = match[1].trim();
      const line = lineNumber(text, match.index);
      if (!/^(?:tests|framework_tests)\//.test(reference)) {
        add("NON_EXACT_NODE", rel, line, reference);
      } else if (!resolveNodeReference(reference, nodeSet)) {
        const sourceLine = text.split(/\r?\n/)[line - 1] || "";
        if (/\bNON-CURRENT\b/.test(sourceLine)) {
          nonCurrentReferences += 1;
        } else {
          add("STALE_NODE", rel, line, reference);
        }
      }
    }

    for (const match of text.matchAll(/`([^`\n]*\.py\/test_[^`\n]+)`/g)) {
      add("NON_EXACT_NODE", rel, lineNumber(text, match.index), match[1].trim());
    }

    for (const match of text.matchAll(/`([^`\n]+\.py)`\s*\/\s*`(test_[^`\n]+)`/g)) {
      add(
        "NON_EXACT_NODE",
        rel,
        lineNumber(text, match.index),
        `${match[1].trim()}/${match[2].trim()}`,
      );
    }

    if (rel === TEXT_BLOCK_DOCS.checklist || rel === TEXT_BLOCK_DOCS.cases) {
      const lines = text.split(/\r?\n/);
      for (const match of text.matchAll(/`([^`\n]+)`/g)) {
        const reference = match[1].trim();
        const line = lineNumber(text, match.index);
        if (
          rel === TEXT_BLOCK_DOCS.cases &&
          !lines[line - 1].includes("Автотест")
        ) {
          continue;
        }
        const fileOnly =
          /^test_[A-Za-z0-9_]+\.py$/.test(reference) ||
          /^(?:tests|framework_tests)\/.*test_[A-Za-z0-9_]+\.py$/.test(reference) ||
          /\/(?:tests|framework_tests)\/.*test_[A-Za-z0-9_]+\.py$/.test(reference);
        const bareNode = /^test_[A-Za-z0-9_]+(?:\[[^\]]+\])?$/.test(reference);
        if (fileOnly || bareNode) {
          add("NON_EXACT_NODE", rel, line, reference);
        }
      }
    }

    for (const match of text.matchAll(/Релизный SDET-аудит stage\s*[—-]\s*2026-05-25|Доказательства stage 2026-05-25/g)) {
      add("RAW_RUNTIME_AUDIT", rel, lineNumber(text, match.index), match[0]);
    }

    for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      let target = match[1].trim().replace(/^<|>$/g, "").split(/\s+[\"']/)[0];
      target = target.split("#")[0];
      if (!target || /^(?:https?:|mailto:|data:)/.test(target)) continue;
      const resolved = path.resolve(path.dirname(file), decodeURIComponent(target));
      if (!fs.existsSync(resolved)) {
        add("BROKEN_LINK", rel, lineNumber(text, match.index), target);
      }
    }
  }

  const gapsRel = "docs/gaps/gap-analysis.md";
  const gapsFile = path.join(root, gapsRel);
  if (fs.existsSync(gapsFile)) {
    const gapRows = parseConfirmedGapRows(fs.readFileSync(gapsFile, "utf8"));
    confirmedGaps = gapRows.length;
    if (!gapRows.length) {
      add("GAP_TABLE_STRUCTURE", gapsRel, 1, "Нет строк в разделе подтверждённых пробелов");
    }
    for (const row of gapRows) {
      if (row.cells.length !== 4) {
        add("GAP_TABLE_STRUCTURE", gapsRel, row.line, "Ожидалось 4 колонки");
        continue;
      }
      const [behavior, evidence, risk, owner] = row.cells;
      if (behavior.length < 20 || !/[А-Яа-яЁё]/.test(behavior)) {
        add("GAP_FUNCTIONAL_DESCRIPTION", gapsRel, row.line, behavior);
      }
      if (/\b(?:задач\w*|task|bitrix)\s*(?:#|№|id)?\s*\d{4,}\b/i.test(behavior) || /\b\d{5,}\b/.test(behavior)) {
        add("GAP_TASK_IDENTITY", gapsRel, row.line, behavior);
      }
      if (!evidence) add("GAP_EVIDENCE", gapsRel, row.line, "Не указано доказательство");
      if (!/^P[0-2](?:\/P[0-2])?$/.test(risk)) {
        add("GAP_RISK", gapsRel, row.line, risk);
      }
      if (!owner) add("GAP_OWNER", gapsRel, row.line, "Не указан владелец");
    }
  }

  const archiveFiles = walkFiles(path.join(root, "docs", "archive"), (file) =>
    /\.(?:md|puml|plantuml|pu)$/.test(file),
  ).filter((file) => path.basename(file) !== "README.md");
  for (const file of archiveFiles) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.split(/\r?\n/).slice(0, 12).join("\n").includes("archived/non-normative")) {
      add("ARCHIVE_STATUS", relative(root, file), 1, "Нет статуса archived/non-normative");
    }
  }

  const docs = {};
  for (const [name, rel] of Object.entries(TEXT_BLOCK_DOCS)) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) add("MISSING_DOC", rel, 1, `Нет обязательного документа ${name}`);
    else docs[name] = fs.readFileSync(file, "utf8");
  }

  const rows = docs.coverage ? parseTraceabilityRows(docs.coverage) : [];
  const rowsByManual = new Map(rows.map((row) => [row.manual, row]));
  for (const [manualId, requirementId] of REQUIRED_TEXT_BLOCK_ROWS) {
    const row = rowsByManual.get(manualId);
    if (!row) {
      add("TRACEABILITY_ROW", TEXT_BLOCK_DOCS.coverage, 1, `Нет цепочки для ${manualId}`);
      continue;
    }
    if (row.requirement !== requirementId) {
      add("TRACEABILITY_REQUIREMENT", TEXT_BLOCK_DOCS.coverage, 1, `${manualId}: неверный requirement`);
    }
    if (!/^SCN-EDITOR-TEXT-[A-Z0-9-]+$/.test(row.scenario)) {
      add("TRACEABILITY_SCENARIO", TEXT_BLOCK_DOCS.coverage, 1, `${manualId}: неверный scenario ID`);
    }
    if (!/^CHK-EDITOR-TEXT-[A-Z0-9-]+$/.test(row.checklist)) {
      add("TRACEABILITY_CHECKLIST", TEXT_BLOCK_DOCS.coverage, 1, `${manualId}: неверный checklist ID`);
    }
    if (!/^TC-EDITOR-TEXT-[A-Z0-9-]+$/.test(row.testCase)) {
      add("TRACEABILITY_TEST_CASE", TEXT_BLOCK_DOCS.coverage, 1, `${manualId}: неверный test-case ID`);
    }
    if (!nodeSet.has(row.node)) {
      add("TRACEABILITY_NODE", TEXT_BLOCK_DOCS.coverage, 1, `${manualId}: node не собран: ${row.node}`);
    }
    if (!profileNodes.get(row.profile)?.has(row.node)) {
      add(
        "TRACEABILITY_PROFILE",
        TEXT_BLOCK_DOCS.coverage,
        1,
        `${manualId}: node не входит в profile ${row.profile}`,
      );
    }
    const actualLayer = nodeLayers.get(row.node);
    if (actualLayer !== row.layer) {
      add(
        "TRACEABILITY_LAYER",
        TEXT_BLOCK_DOCS.coverage,
        1,
        `${manualId}: layer ${row.layer}, в slider-autotests ${actualLayer || "не классифицирован"}`,
      );
    }
    for (const [docName, field] of [
      ["basis", row.requirement],
      ["checklist", row.checklist],
      ["checklist", row.manual],
      ["cases", row.testCase],
      ["cases", row.manual],
      ["provenance", row.requirement],
    ]) {
      if (docs[docName] && !docs[docName].includes(field)) {
        add("TRACEABILITY_MISSING_REF", TEXT_BLOCK_DOCS[docName], 1, `${field} отсутствует в ${docName}`);
      }
    }
  }

  const knowledge = validateKnowledgeLedgers({
    root,
    collectedNodes: nodeSet,
    nodeLayers,
    testCaseIds,
  });
  errors.push(...knowledge.errors);
  const bugReproductions = validateBugReproductionLedger(
    root,
    new Set(knowledge.indexes?.findingsById?.keys() ?? []),
  );
  errors.push(...bugReproductions.errors);

  return {
    errors,
    stats: {
      activeMarkdown: activeMarkdown.length,
      archiveTextFiles: archiveFiles.length,
      collectNodes: collectNodes.length,
      textBlockChains: rows.length,
      confirmedGaps,
      nonCurrentReferences,
      knowledge: knowledge.stats,
      knowledgeCanonicalSha256: knowledge.canonicalSha256,
      bugReproductions: bugReproductions.stats,
    },
  };
}

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--root") args.root = argv[++index];
    else if (arg === "--collect-file") args.collectFile = argv[++index];
    else if (arg === "--slider-autotests-path") {
      args.sliderAutotestsPath = argv[++index];
    }
    else if (arg === "--help") args.help = true;
    else throw new Error(`Неизвестный аргумент: ${arg}`);
  }
  return args;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help || !args.sliderAutotestsPath) {
      console.log("Использование:");
      console.log(
        "  node scripts/check-qa-docs.js --slider-autotests-path /path/to/slider-autotests",
      );
      console.log(
        "  node scripts/check-qa-docs.js --slider-autotests-path /path/to/slider-autotests --collect-file /path/to/collect.txt",
      );
      process.exitCode = args.help ? 0 : 2;
      return;
    }
    const root = path.resolve(args.root || process.cwd());
    const sliderAutotestsPath = path.resolve(args.sliderAutotestsPath);
    const collectNodes = args.collectFile
      ? parseCollectOutput(fs.readFileSync(path.resolve(args.collectFile), "utf8"))
      : collectFromSliderAutotests(sliderAutotestsPath);
    const evidence = loadSliderAutotestsEvidence(sliderAutotestsPath, collectNodes);
    const result = runChecks({ root, collectNodes, ...evidence });
    result.errors.push(...validateKnowledgeRetrievalContract(root));
    const legacyInventory = validateLegacyReconciliationInventory(root);
    result.errors.push(...legacyInventory.errors.map((message) => ({
      code: "LEGACY_RECONCILIATION_INVENTORY_DRIFT",
      file: "contracts/legacy-reconciliation-inventory.json",
      line: 1,
      message,
    })));
    result.stats.legacyReconciliation = legacyInventory.stats;
    const baselineErrors = validateBaselineRenewalLedgerFile(root);
    result.errors.push(...baselineErrors.map((message) => ({ code: "BASELINE_RENEWAL_LEDGER", file: "docs/knowledge/baseline-renewal-ledger.json", line: 1, message })));
    const r1Errors = validateR1AcceptanceFile(root);
    result.errors.push(...r1Errors.map((message) => ({ code: "R1_ACCEPTANCE_RECONCILIATION", file: "docs/knowledge/r1-acceptance-reconciliation.json", line: 1, message })));
    const efAuth001Errors = validateEfAuth001OracleFile(root);
    result.errors.push(...efAuth001Errors.map((message) => ({ code: "EF_AUTH_001_ORACLE_ACCEPTANCE", file: "docs/knowledge/ef-auth-001-oracle-acceptance.json", line: 1, message })));
    const efAuth001Exact2Errors = validateEfAuth001Exact2ExecutionFile(root);
    result.errors.push(...efAuth001Exact2Errors.map((message) => ({ code: "EF_AUTH_001_EXACT2_EXECUTION_RECONCILIATION", file: "docs/knowledge/ef-auth-001-exact2-execution-reconciliation.json", line: 1, message })));
    const efAuth002Exact3Errors = validateEfAuth002Exact3ExecutionFile(root);
    result.errors.push(...efAuth002Exact3Errors.map((message) => ({ code: "EF_AUTH_002_EXACT3_EXECUTION_RECONCILIATION", file: "docs/knowledge/ef-auth-002-exact3-execution-reconciliation.json", line: 1, message })));
    const efAuth003CurrentSurfaceErrors = validateEfAuth003CurrentSurfaceFile(root);
    result.errors.push(...efAuth003CurrentSurfaceErrors.map((message) => ({ code: "EF_AUTH_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-auth-003-current-surface-reconciliation.json", line: 1, message })));
    const efAuth004CurrentSurfaceErrors = validateEfAuth004CurrentSurfaceFile(root);
    result.errors.push(...efAuth004CurrentSurfaceErrors.map((message) => ({ code: "EF_AUTH_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-auth-004-current-surface-reconciliation.json", line: 1, message })));
    const efErr002CurrentSurfaceErrors = validateEfErr002CurrentSurfaceFile(root);
    result.errors.push(...efErr002CurrentSurfaceErrors.map((message) => ({ code: "EF_ERR_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-err-002-current-surface-reconciliation.json", line: 1, message })));
    const efErr003CurrentSurfaceErrors = validateEfErr003CurrentSurfaceFile(root);
    result.errors.push(...efErr003CurrentSurfaceErrors.map((message) => ({ code: "EF_ERR_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-err-003-current-surface-reconciliation.json", line: 1, message })));
    const efErr004CurrentSurfaceErrors = validateEfErr004CurrentSurfaceFile(root);
    result.errors.push(...efErr004CurrentSurfaceErrors.map((message) => ({ code: "EF_ERR_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-err-004-current-surface-reconciliation.json", line: 1, message })));
    const efErr005CurrentSurfaceErrors = validateEfErr005CurrentSurfaceFile(root);
    const efHyd002CurrentSurfaceErrors = validateEfHyd002CurrentSurfaceFile(root);
    result.errors.push(...efHyd002CurrentSurfaceErrors.map((message) => ({ code: "EF_HYD_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-hyd-002-current-surface-reconciliation.json", line: 1, message })));
    result.errors.push(...efErr005CurrentSurfaceErrors.map((message) => ({ code: "EF_ERR_005_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-err-005-current-surface-reconciliation.json", line: 1, message })));
    const efHyd003 = spawnSync(process.execPath, [path.join(__dirname, "ef-hyd-003-current-surface-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efHyd003.status !== 0) result.errors.push({ code: "EF_HYD_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-hyd-003-current-surface-reconciliation.json", line: 1, message: (efHyd003.stderr || efHyd003.stdout).trim() });
    const efHyd004 = spawnSync(process.execPath, [path.join(__dirname, "ef-hyd-004-current-surface-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efHyd004.status !== 0) result.errors.push({ code: "EF_HYD_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-hyd-004-current-surface-reconciliation.json", line: 1, message: (efHyd004.stderr || efHyd004.stdout).trim() });
    const efHyd005 = spawnSync(process.execPath, [path.join(__dirname, "ef-hyd-005-current-surface-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efHyd005.status !== 0) result.errors.push({ code: "EF_HYD_005_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-hyd-005-current-surface-reconciliation.json", line: 1, message: (efHyd005.stderr || efHyd005.stdout).trim() });
    const efExp002 = spawnSync(process.execPath, [path.join(__dirname, "ef-exp-002-current-surface-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efExp002.status !== 0) result.errors.push({ code: "EF_EXP_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-exp-002-current-surface-reconciliation.json", line: 1, message: (efExp002.stderr || efExp002.stdout).trim() });
    const efExp003 = spawnSync(process.execPath, [path.join(__dirname, "ef-exp-003-current-surface-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efExp003.status !== 0) result.errors.push({ code: "EF_EXP_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-exp-003-current-surface-reconciliation.json", line: 1, message: (efExp003.stderr || efExp003.stdout).trim() });
    const efHyd001 = spawnSync(process.execPath, [path.join(__dirname, "ef-hyd-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (efHyd001.status !== 0) result.errors.push({ code: "EF_HYD_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-hyd-001-current-surface-reconciliation.json", line: 1, message: (efHyd001.stderr || efHyd001.stdout).trim() });
    const efItem001 = spawnSync(process.execPath, [path.join(__dirname, "ef-item-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (efItem001.status !== 0) result.errors.push({ code: "EF_ITEM_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-item-001-current-surface-reconciliation.json", line: 1, message: (efItem001.stderr || efItem001.stdout).trim() });
    const efItem002 = spawnSync(process.execPath, [path.join(__dirname, "ef-item-002-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (efItem002.status !== 0) result.errors.push({ code: "EF_ITEM_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-item-002-current-surface-reconciliation.json", line: 1, message: (efItem002.stderr || efItem002.stdout).trim() });
    const efItem003 = spawnSync(process.execPath, [path.join(__dirname, "ef-item-003-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (efItem003.status !== 0) result.errors.push({ code: "EF_ITEM_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-item-003-current-surface-reconciliation.json", line: 1, message: (efItem003.stderr || efItem003.stdout).trim() });
    const efItem004 = spawnSync(process.execPath, [path.join(__dirname, "ef-item-004-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (efItem004.status !== 0) result.errors.push({ code: "EF_ITEM_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/ef-item-004-current-surface-reconciliation.json", line: 1, message: (efItem004.stderr || efItem004.stdout).trim() });
    const efShapeFontFamilySync001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-family-sync-001-logic-model-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontFamilySync001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_FAMILY_SYNC_001_LOGIC_MODEL_RECONCILIATION", file: "docs/knowledge/ef-shape-font-family-sync-001-logic-model-reconciliation.json", line: 1, message: (efShapeFontFamilySync001.stderr || efShapeFontFamilySync001.stdout).trim() });
    const efShapeFontDesign001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-family-sync-001-test-design-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontDesign001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_FAMILY_SYNC_001_TEST_DESIGN_RECONCILIATION", file: "docs/knowledge/ef-shape-font-family-sync-001-test-design-reconciliation.json", line: 1, message: (efShapeFontDesign001.stderr || efShapeFontDesign001.stdout).trim() });
    const efShapeFontAutomationFeasibility001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-family-sync-001-automation-feasibility-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontAutomationFeasibility001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_FAMILY_SYNC_001_AUTOMATION_FEASIBILITY_RECONCILIATION", file: "docs/knowledge/ef-shape-font-family-sync-001-automation-feasibility-reconciliation.json", line: 1, message: (efShapeFontAutomationFeasibility001.stderr || efShapeFontAutomationFeasibility001.stdout).trim() });
    const efShapeFontPersistence001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-persistence-001-logic-model-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontPersistence001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_PERSISTENCE_001_LOGIC_MODEL_RECONCILIATION", file: "docs/knowledge/ef-shape-font-persistence-001-logic-model-reconciliation.json", line: 1, message: (efShapeFontPersistence001.stderr || efShapeFontPersistence001.stdout).trim() });

    const efShapeFontPersistenceDesign001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-persistence-001-test-design-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontPersistenceDesign001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_PERSISTENCE_001_TEST_DESIGN_RECONCILIATION", file: "docs/knowledge/ef-shape-font-persistence-001-test-design-reconciliation.json", line: 1, message: (efShapeFontPersistenceDesign001.stderr || efShapeFontPersistenceDesign001.stdout).trim() });

    const efShapeFontPersistenceFeasibility001 = spawnSync(process.execPath, [path.join(__dirname, "ef-shape-font-persistence-001-automation-feasibility-reconciliation.mjs"), root], { encoding: "utf8" });
    if (efShapeFontPersistenceFeasibility001.status !== 0) result.errors.push({ code: "EF_SHAPE_FONT_PERSISTENCE_001_AUTOMATION_FEASIBILITY_RECONCILIATION", file: "docs/knowledge/ef-shape-font-persistence-001-automation-feasibility-reconciliation.json", line: 1, message: (efShapeFontPersistenceFeasibility001.stderr || efShapeFontPersistenceFeasibility001.stdout).trim() });
    const praAuthSaveRefresh001 = spawnSync(process.execPath, [path.join(__dirname, "pra-auth-save-refresh-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (praAuthSaveRefresh001.status !== 0) result.errors.push({ code: "PRA_AUTH_SAVE_REFRESH_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/pra-auth-save-refresh-001-current-surface-reconciliation.json", line: 1, message: (praAuthSaveRefresh001.stderr || praAuthSaveRefresh001.stdout).trim() });
    const dashAuth001 = spawnSync(process.execPath, [path.join(__dirname, "dash-auth-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashAuth001.status !== 0) result.errors.push({ code: "DASH_AUTH_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-auth-001-current-surface-reconciliation.json", line: 1, message: (dashAuth001.stderr || dashAuth001.stdout).trim() });
    const dashAuth002 = spawnSync(process.execPath, [path.join(__dirname, "dash-auth-002-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashAuth002.status !== 0) result.errors.push({ code: "DASH_AUTH_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-auth-002-current-surface-reconciliation.json", line: 1, message: (dashAuth002.stderr || dashAuth002.stdout).trim() });
    const dashAuth003 = spawnSync(process.execPath, [path.join(__dirname, "dash-auth-003-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashAuth003.status !== 0) result.errors.push({ code: "DASH_AUTH_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-auth-003-current-surface-reconciliation.json", line: 1, message: (dashAuth003.stderr || dashAuth003.stdout).trim() });
    const dashAuth004 = spawnSync(process.execPath, [path.join(__dirname, "dash-auth-004-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashAuth004.status !== 0) result.errors.push({ code: "DASH_AUTH_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-auth-004-current-surface-reconciliation.json", line: 1, message: (dashAuth004.stderr || dashAuth004.stdout).trim() });
    const dashEnv001 = spawnSync(process.execPath, [path.join(__dirname, "dash-env-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashEnv001.status !== 0) result.errors.push({ code: "DASH_ENV_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-env-001-current-surface-reconciliation.json", line: 1, message: (dashEnv001.stderr || dashEnv001.stdout).trim() });
    const dashLic001 = spawnSync(process.execPath, [path.join(__dirname, "dash-lic-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashLic001.status !== 0) result.errors.push({ code: "DASH_LIC_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-lic-001-current-surface-reconciliation.json", line: 1, message: (dashLic001.stderr || dashLic001.stdout).trim() });
    const dashTpl001 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-001-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl001.status !== 0) result.errors.push({ code: "DASH_TPL_001_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-001-current-surface-reconciliation.json", line: 1, message: (dashTpl001.stderr || dashTpl001.stdout).trim() });
    const dashTpl002 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-002-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl002.status !== 0) result.errors.push({ code: "DASH_TPL_002_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-002-current-surface-reconciliation.json", line: 1, message: (dashTpl002.stderr || dashTpl002.stdout).trim() });
    const dashTpl003 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-003-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl003.status !== 0) result.errors.push({ code: "DASH_TPL_003_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-003-current-surface-reconciliation.json", line: 1, message: (dashTpl003.stderr || dashTpl003.stdout).trim() });
    const dashTpl004 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-004-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl004.status !== 0) result.errors.push({ code: "DASH_TPL_004_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-004-current-surface-reconciliation.json", line: 1, message: (dashTpl004.stderr || dashTpl004.stdout).trim() });
    const dashTpl005 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-005-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl005.status !== 0) result.errors.push({ code: "DASH_TPL_005_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-005-current-surface-reconciliation.json", line: 1, message: (dashTpl005.stderr || dashTpl005.stdout).trim() });
    const dashTpl006 = spawnSync(process.execPath, [path.join(__dirname, "dash-tpl-006-current-surface-reconciliation.js"), root], { encoding: "utf8" });
    if (dashTpl006.status !== 0) result.errors.push({ code: "DASH_TPL_006_CURRENT_SURFACE_RECONCILIATION", file: "docs/knowledge/dash-tpl-006-current-surface-reconciliation.json", line: 1, message: (dashTpl006.stderr || dashTpl006.stdout).trim() });
    const acceptanceErrors = validateProductRequirementAcceptanceFile(root);
    result.errors.push(...acceptanceErrors.map((message) => ({ code: "PRODUCT_REQUIREMENT_ACCEPTANCE", file: "docs/knowledge/product-requirement-acceptance.json", line: 1, message })));
    const stateMachineResult = runStateMachineChecks(root);
    result.errors.push(...stateMachineResult.errors);
    result.stats.stateMachines = stateMachineResult.stats;
    if (result.errors.length) {
      console.error(`QA DOCS CHECK: FAIL (${result.errors.length})`);
      for (const error of result.errors) {
        console.error(`${error.code} ${error.file}:${error.line} ${error.message}`);
      }
      process.exitCode = 1;
      return;
    }
    console.log("QA DOCS CHECK: PASS");
    console.log("QA KNOWLEDGE CHECK: PASS");
    console.log(`requirements=${result.stats.knowledge.requirements}`);
    console.log(
      `requirement_versions=${result.stats.knowledge.requirementVersions}`,
    );
    console.log(`findings=${result.stats.knowledge.findings}`);
    console.log(
      `coverage_scenarios=${result.stats.knowledge.coverageScenarios}`,
    );
    console.log(
      `unclassified_scenarios=${result.stats.knowledge.unclassifiedScenarios}`,
    );
    console.log(
      `unclassified_transitions=${result.stats.bugReproductions.unclassifiedTransitions}`,
    );
    console.log(JSON.stringify(result.stats, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

if (require.main === module) main();

module.exports = {
  collectFromSliderAutotests,
  loadSliderAutotestsEvidence,
  parseLayerRules,
  parseMetadataBlock,
  parseCollectOutput,
  parseTargetedProfiles,
  parseTraceabilityRows,
  resolveRepositoryPython,
  resolveNodeReference,
  buildLegacyReconciliationInventory,
  validateLegacyReconciliationInventory,
  runChecks,
  runStateMachineChecks,
};
