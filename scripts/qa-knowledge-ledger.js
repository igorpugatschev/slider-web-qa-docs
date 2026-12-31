#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const LEDGER_FILES = {
  requirements: "docs/knowledge/requirements.json",
  productDecisions: "docs/knowledge/product-decisions.json",
  findings: "docs/knowledge/findings.json",
  coverage: "docs/knowledge/coverage-ledger.json",
};

const ID_PATTERNS = {
  requirement: /^REQ-[A-Z0-9]+(?:-[A-Z0-9]+)+$/,
  decision: /^DEC-[A-Z0-9]+(?:-[A-Z0-9]+)+$/,
  finding: /^(?:BUG|DRIFT|OBS|GAP)-[A-Z0-9]+(?:-[A-Z0-9]+)+$/,
  scenario: /^SCN-[A-Z0-9]+(?:-[A-Z0-9]+)+$/,
  testCase: /^TC-[A-Z0-9]+(?:-[A-Z0-9]+)+$/,
};

const TASK_IDENTITY = /(?:^|-)(?:TASK-?|T-?)?\d{4,}(?:-|$)/i;
const COVERAGE_DECISIONS = new Set([
  "existing_automation",
  "new_automation",
  "manual",
  "characterization",
  "blocked_by_testability",
  "not_applicable",
]);
const FOLLOW_UP_DECISIONS = new Set([
  "new_automation",
  "manual",
  "blocked_by_testability",
  "not_applicable",
]);
const DELTA_CLASSIFICATIONS = new Set(["UPDATE", "MERGE", "SUPERSEDE", "SKIP"]);
const DELTA_COLLECTIONS = {
  requirements: { document: "requirements", collection: "requirements", id: "requirement_id", pattern: ID_PATTERNS.requirement },
  product_decisions: { document: "productDecisions", collection: "product_decisions", id: "decision_id", pattern: ID_PATTERNS.decision },
  findings: { document: "findings", collection: "findings", id: "finding_id", pattern: ID_PATTERNS.finding },
  coverage_changes: { document: "coverage", collection: "coverage_scenarios", id: "scenario_id", pattern: ID_PATTERNS.scenario },
};
const DELTA_KEYS = new Set([
  "schema_version", "source_task", "acceptance_ref", "accepted_stage_sha",
  "classification", "reason", "requirements", "product_decisions", "findings",
  "coverage_changes", "test_case_changes", "superseded_ids", "evidence_refs",
]);

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }
  return value;
}

function canonicalSha256(value) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(canonicalize(value)))
    .digest("hex");
}

function loadLedgers(root) {
  return Object.fromEntries(
    Object.entries(LEDGER_FILES).map(([key, relativePath]) => [
      key,
      JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8")),
    ]),
  );
}

function validateKnowledgeDelta(delta) {
  const errors = [];
  const add = (code, message) => errors.push({ code, message });
  if (!delta || typeof delta !== "object" || Array.isArray(delta)) {
    return [{ code: "DELTA_TYPE", message: "knowledge delta must be an object" }];
  }
  if (delta.schema_version !== 2) add("DELTA_SCHEMA", "schema_version must be 2");
  for (const key of Object.keys(delta)) {
    if (!DELTA_KEYS.has(key)) add("DELTA_UNKNOWN_FIELD", `unknown field: ${key}`);
  }
  if (!DELTA_CLASSIFICATIONS.has(delta.classification)) add("DELTA_CLASSIFICATION", "classification must be UPDATE, MERGE, SUPERSEDE or SKIP");
  if (typeof delta.source_task !== "string" || !/^\d{4,}$/.test(delta.source_task)) add("DELTA_SOURCE_TASK", "source_task must contain the numeric task id");
  if (typeof delta.acceptance_ref !== "string" || !delta.acceptance_ref.trim()) add("DELTA_ACCEPTANCE", "acceptance_ref is required");
  if (typeof delta.accepted_stage_sha !== "string" || !/^[0-9a-f]{40}$/.test(delta.accepted_stage_sha)) add("DELTA_STAGE_SHA", "accepted_stage_sha must be a full Git SHA");
  if (typeof delta.reason !== "string" || !delta.reason.trim()) add("DELTA_REASON", "reason is required");
  if (!Array.isArray(delta.evidence_refs) || delta.evidence_refs.length === 0 || delta.evidence_refs.some((item) => typeof item !== "string" || !item.trim())) add("DELTA_EVIDENCE", "evidence_refs must contain at least one non-empty reference");

  let changeCount = 0;
  for (const [key, config] of Object.entries(DELTA_COLLECTIONS)) {
    const records = delta[key] ?? [];
    if (!Array.isArray(records)) {
      add("DELTA_COLLECTION", `${key} must be an array`);
      continue;
    }
    changeCount += records.length;
    const ids = new Set();
    for (const record of records) {
      const id = record?.[config.id];
      if (typeof id !== "string" || !config.pattern.test(id) || TASK_IDENTITY.test(id)) add("DELTA_STABLE_ID", `${key} has invalid task-neutral id: ${String(id)}`);
      if (ids.has(id)) add("DELTA_DUPLICATE_ID", `${key} duplicates ${id}`);
      ids.add(id);
    }
  }
  for (const key of ["test_case_changes", "superseded_ids"]) {
    if (!Array.isArray(delta[key] ?? [])) add("DELTA_COLLECTION", `${key} must be an array`);
  }
  changeCount += Array.isArray(delta.test_case_changes) ? delta.test_case_changes.length : 0;
  if (delta.classification === "SKIP" && changeCount !== 0) add("DELTA_SKIP_CHANGES", "SKIP must not contain knowledge changes");
  if (delta.classification !== "SKIP" && changeCount === 0) add("DELTA_EMPTY", `${delta.classification} must contain at least one change`);
  if (delta.classification === "SUPERSEDE" && (!Array.isArray(delta.superseded_ids) || delta.superseded_ids.length === 0)) add("DELTA_SUPERSEDE", "SUPERSEDE must list superseded_ids");
  return errors;
}

function planKnowledgeDelta(documents, delta) {
  const errors = validateKnowledgeDelta(delta);
  if (errors.length) return { errors, operations: [] };
  const operations = [];
  for (const [key, config] of Object.entries(DELTA_COLLECTIONS)) {
    const current = documents[config.document]?.[config.collection] ?? [];
    const currentById = new Map(current.map((record) => [record[config.id], record]));
    for (const record of delta[key] ?? []) {
      const existing = currentById.get(record[config.id]);
      operations.push({
        collection: key,
        id: record[config.id],
        operation: existing ? (JSON.stringify(canonicalize(existing)) === JSON.stringify(canonicalize(record)) ? "unchanged" : "replace") : "insert",
      });
    }
  }
  for (const change of delta.test_case_changes ?? []) operations.push({ collection: "test_case_changes", id: change.path ?? change.test_case_id ?? "unknown", operation: "manual" });
  return { errors: [], classification: delta.classification, operations };
}

function applyKnowledgeDelta(documents, delta) {
  const plan = planKnowledgeDelta(documents, delta);
  if (plan.errors.length) return { errors: plan.errors, documents, plan };
  const updated = JSON.parse(JSON.stringify(documents));
  if (delta.classification === "SKIP") return { errors: [], documents: updated, plan };
  for (const [key, config] of Object.entries(DELTA_COLLECTIONS)) {
    const collection = updated[config.document][config.collection];
    for (const record of delta[key] ?? []) {
      const index = collection.findIndex((item) => item[config.id] === record[config.id]);
      if (index === -1) collection.push(record);
      else collection[index] = record;
    }
  }
  return { errors: [], documents: updated, plan };
}

function writeLedgers(root, documents, previousDocuments = null) {
  const changed = [];
  for (const [key, relativePath] of Object.entries(LEDGER_FILES)) {
    if (previousDocuments && JSON.stringify(canonicalize(previousDocuments[key])) === JSON.stringify(canonicalize(documents[key]))) continue;
    const target = path.join(root, relativePath);
    const temporary = `${target}.tmp`;
    fs.writeFileSync(temporary, `${JSON.stringify(canonicalize(documents[key]))}\n`);
    fs.renameSync(temporary, target);
    changed.push(relativePath);
  }
  return changed;
}

function structuralCheck(root, documents = loadLedgers(root)) {
  const nodes = new Set(documents.coverage.coverage_scenarios.flatMap((scenario) => scenario.automation_refs ?? []));
  const testCases = new Set(documents.coverage.coverage_scenarios.map((scenario) => scenario.test_case_id));
  return validateKnowledgeLedgers({ root, documents, collectedNodes: nodes, testCaseIds: testCases });
}

function validateDeltaApplication(root, documents, delta) {
  const deltaErrors = validateKnowledgeDelta(delta);
  if (deltaErrors.length) return deltaErrors;
  const updated = applyKnowledgeDelta(documents, delta).documents;
  return structuralCheck(root, updated).errors.map((error) => ({
    code: error.code,
    message: error.message,
  }));
}

function validateKnowledgeLedgers({
  root,
  documents: suppliedDocuments = null,
  collectedNodes = new Set(),
  nodeLayers = new Map(),
  testCaseIds = null,
}) {
  const errors = [];
  const add = (code, file, message) => {
    errors.push({ code, file, line: 1, message });
  };
  let documents = suppliedDocuments;
  try {
    documents ??= loadLedgers(root);
  } catch (error) {
    add("LEDGER_READ", "docs/knowledge", error.message);
    return {
      errors,
      stats: {
        requirements: 0,
        requirementVersions: 0,
        productDecisions: 0,
        findings: 0,
        coverageScenarios: 0,
        unclassifiedScenarios: 0,
      },
      canonicalSha256: canonicalSha256({}),
    };
  }

  const requirements = documents.requirements.requirements;
  const productDecisions = documents.productDecisions.product_decisions;
  const findings = documents.findings.findings;
  const coverageScenarios = documents.coverage.coverage_scenarios;
  for (const [collection, file, name] of [
    [requirements, LEDGER_FILES.requirements, "requirements"],
    [productDecisions, LEDGER_FILES.productDecisions, "product_decisions"],
    [findings, LEDGER_FILES.findings, "findings"],
    [coverageScenarios, LEDGER_FILES.coverage, "coverage_scenarios"],
  ]) {
    if (!Array.isArray(collection)) {
      add("LEDGER_COLLECTION", file, `${name} must be an array`);
    }
  }
  if (
    !Array.isArray(requirements) ||
    !Array.isArray(productDecisions) ||
    !Array.isArray(findings) ||
    !Array.isArray(coverageScenarios)
  ) {
    return {
      errors,
      stats: {
        requirements: 0,
        requirementVersions: 0,
        productDecisions: 0,
        findings: 0,
        coverageScenarios: 0,
        unclassifiedScenarios: 0,
      },
      canonicalSha256: canonicalSha256(documents),
    };
  }

  function validateStableId(id, pattern, file, label) {
    if (typeof id !== "string" || !pattern.test(id)) {
      add("STABLE_ID", file, `${label} has invalid stable id: ${String(id)}`);
      return;
    }
    if (TASK_IDENTITY.test(id)) {
      add("TASK_IDENTITY", file, `${label} contains task identity: ${id}`);
    }
  }

  function indexById(items, field, pattern, file, label) {
    const index = new Map();
    for (const item of items) {
      const id = item?.[field];
      validateStableId(id, pattern, file, label);
      if (typeof id !== "string") continue;
      if (index.has(id)) add("DUPLICATE_ID", file, `duplicate ${label}: ${id}`);
      else index.set(id, item);
    }
    return index;
  }

  const requirementsById = indexById(
    requirements,
    "requirement_id",
    ID_PATTERNS.requirement,
    LEDGER_FILES.requirements,
    "requirement",
  );
  const decisionsById = indexById(
    productDecisions,
    "decision_id",
    ID_PATTERNS.decision,
    LEDGER_FILES.productDecisions,
    "product decision",
  );
  const findingsById = indexById(
    findings,
    "finding_id",
    ID_PATTERNS.finding,
    LEDGER_FILES.findings,
    "finding",
  );
  const scenariosById = indexById(
    coverageScenarios,
    "scenario_id",
    ID_PATTERNS.scenario,
    LEDGER_FILES.coverage,
    "coverage scenario",
  );

  let requirementVersions = 0;
  for (const requirement of requirements) {
    const versions = Array.isArray(requirement.versions)
      ? requirement.versions
      : [];
    requirementVersions += versions.length;
    const current = versions.filter((version) => version?.status === "current");
    if (current.length > 1) {
      add(
        "CURRENT_VERSION_COUNT",
        LEDGER_FILES.requirements,
        `${requirement.requirement_id} has ${current.length} current versions`,
      );
    }
    if (requirement.current_version === null) {
      if (current.length !== 0) {
        add(
          "CURRENT_VERSION_MISMATCH",
          LEDGER_FILES.requirements,
          `${requirement.requirement_id} declares null current_version with a current version`,
        );
      }
    } else if (
      current.length !== 1 ||
      current[0]?.version !== requirement.current_version
    ) {
      add(
        "CURRENT_VERSION_MISMATCH",
        LEDGER_FILES.requirements,
        `${requirement.requirement_id} current_version does not match history`,
      );
    }
    const versionNumbers = new Set();
    for (const version of versions) {
      if (versionNumbers.has(version.version)) {
        add(
          "DUPLICATE_VERSION",
          LEDGER_FILES.requirements,
          `${requirement.requirement_id} duplicates version ${version.version}`,
        );
      }
      versionNumbers.add(version.version);
      for (const decisionId of version.decision_ids ?? []) {
        if (!decisionsById.has(decisionId)) {
          add(
            "REQUIREMENT_DECISION",
            LEDGER_FILES.requirements,
            `${requirement.requirement_id} references unknown decision ${decisionId}`,
          );
        }
      }
    }
  }

  const lifecycleRows = requirements.filter((requirement) => requirement.lifecycle);
  const splitParents = lifecycleRows.filter((requirement) => requirement.lifecycle.kind === "superseded_by_split");
  const splitChildren = lifecycleRows.filter((requirement) => requirement.lifecycle.kind === "split_child");
  const acceptedNarrow = lifecycleRows.filter((requirement) => requirement.lifecycle.kind === "accepted_narrow_version");
  const merged = lifecycleRows.filter((requirement) => requirement.lifecycle.kind === "merged_into");
  if (lifecycleRows.length > 0) {
    if (acceptedNarrow.length !== 5 || splitParents.length !== 10 || splitChildren.length !== 38 || merged.length !== 1) add("REQUIREMENT_LIFECYCLE_COUNTS", LEDGER_FILES.requirements, "accepted Product lifecycle counts drift");
    const childIds = splitParents.flatMap((requirement) => requirement.lifecycle.child_ids);
    if (childIds.length !== 38 || new Set(childIds).size !== 38 || JSON.stringify([...childIds].sort()) !== JSON.stringify(splitChildren.map((requirement) => requirement.requirement_id).sort())) add("REQUIREMENT_SPLIT_BIJECTION", LEDGER_FILES.requirements, "split parent-child bijection drift");
    for (const child of splitChildren) {
      const parent = requirementsById.get(child.lifecycle.parent_id);
      if (!parent || parent.lifecycle?.kind !== "superseded_by_split" || !parent.lifecycle.child_ids.includes(child.requirement_id)) add("REQUIREMENT_SPLIT_PARENT", LEDGER_FILES.requirements, `${child.requirement_id} split parent drift`);
      if (!child.lifecycle.atomic_id || !child.requirement_id.endsWith(child.lifecycle.atomic_id.replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, ""))) add("REQUIREMENT_ATOMIC_ID", LEDGER_FILES.requirements, `${child.requirement_id} atomic id drift`);
    }
    if (merged[0] && (merged[0].lifecycle.target_id !== "REQ-EDITOR-OFFLINE-MEDIA-002" || JSON.stringify(merged[0].lifecycle.proposal_coverage) !== JSON.stringify(["OFFLINE-MEDIA-002:OFFLINE-RECONNECT-READBACK"]))) add("REQUIREMENT_MERGE_RELATION", LEDGER_FILES.requirements, "merged requirement relation drift");
  }

  for (const decision of productDecisions) {
    if (
      decision.status === "accepted" &&
      (!Array.isArray(decision.provenance) || decision.provenance.length === 0)
    ) {
      add(
        "DECISION_PROVENANCE",
        LEDGER_FILES.productDecisions,
        `${decision.decision_id} has no provenance`,
      );
    }
    for (const requirementId of decision.requirement_ids ?? []) {
      if (!requirementsById.has(requirementId)) {
        add(
          "DECISION_REQUIREMENT",
          LEDGER_FILES.productDecisions,
          `${decision.decision_id} references unknown requirement ${requirementId}`,
        );
      }
    }
  }

  for (const finding of findings) {
    for (const requirementId of finding.requirement_ids ?? []) {
      if (!requirementsById.has(requirementId)) {
        add(
          "FINDING_REQUIREMENT",
          LEDGER_FILES.findings,
          `${finding.finding_id} references unknown requirement ${requirementId}`,
        );
      }
    }
    if (
      finding.status === "fixed" &&
      (!finding.retest ||
        !Array.isArray(finding.retest.evidence) ||
        finding.retest.evidence.length === 0)
    ) {
      add(
        "FIXED_RETEST",
        LEDGER_FILES.findings,
        `${finding.finding_id} is fixed without retest evidence`,
      );
    }
  }

  let unclassifiedScenarios = 0;
  for (const scenario of coverageScenarios) {
    validateStableId(
      scenario.test_case_id,
      ID_PATTERNS.testCase,
      LEDGER_FILES.coverage,
      "test case",
    );
    if (!requirementsById.has(scenario.requirement_id)) {
      add(
        "SCENARIO_REQUIREMENT",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} references unknown requirement ${scenario.requirement_id}`,
      );
    }
    if (testCaseIds !== null && !testCaseIds.has(scenario.test_case_id)) {
      add(
        "TEST_CASE_REF",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} references unknown test case ${scenario.test_case_id}`,
      );
    }
    if (!COVERAGE_DECISIONS.has(scenario.coverage_decision)) {
      unclassifiedScenarios += 1;
      add(
        "COVERAGE_DECISION",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} has no valid coverage decision`,
      );
      continue;
    }
    const automationRefs = Array.isArray(scenario.automation_refs)
      ? scenario.automation_refs
      : [];
    if (
      scenario.coverage_decision === "existing_automation" ||
      scenario.coverage_decision === "new_automation"
    ) {
      if (!automationRefs.length) {
        add(
          "AUTOMATION_NODE",
          LEDGER_FILES.coverage,
          `${scenario.scenario_id} has no automation refs`,
        );
      }
      for (const node of automationRefs) {
        if (!collectedNodes.has(node)) {
          add(
            "AUTOMATION_NODE",
            LEDGER_FILES.coverage,
            `${scenario.scenario_id} references uncollected node ${node}`,
          );
        }
        if (nodeLayers.size && !nodeLayers.has(node)) {
          add(
            "AUTOMATION_LAYER",
            LEDGER_FILES.coverage,
            `${scenario.scenario_id} node has no lifecycle layer ${node}`,
          );
        }
      }
    }
    if (
      scenario.coverage_decision === "manual" &&
      !scenario.manual_reason?.trim()
    ) {
      add(
        "MANUAL_REASON",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} manual coverage has no reason`,
      );
    }
    if (
      scenario.coverage_decision === "blocked_by_testability" &&
      !scenario.gap_id
    ) {
      add(
        "TESTABILITY_GAP",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} blocker has no gap_id`,
      );
    }
    if (
      scenario.coverage_decision === "not_applicable" &&
      !scenario.applicability_reason?.trim()
    ) {
      add(
        "APPLICABILITY_REASON",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} not_applicable has no reason`,
      );
    }
    if (
      scenario.coverage_decision === "characterization" &&
      !FOLLOW_UP_DECISIONS.has(scenario.follow_up_decision)
    ) {
      add(
        "CHARACTERIZATION_FOLLOW_UP",
        LEDGER_FILES.coverage,
        `${scenario.scenario_id} characterization has no valid follow-up decision`,
      );
    }
  }

  return {
    errors,
    stats: {
      requirements: requirements.length,
      requirementVersions,
      productDecisions: productDecisions.length,
      findings: findings.length,
      coverageScenarios: coverageScenarios.length,
      unclassifiedScenarios,
    },
    canonicalSha256: canonicalSha256(documents),
    indexes: {
      requirementsById,
      decisionsById,
      findingsById,
      scenariosById,
    },
  };
}

if (require.main === module) {
  const [command = "check", deltaPath] = process.argv.slice(2);
  if (command === "check") {
    const result = structuralCheck(path.resolve(__dirname, ".."));
    if (result.errors.length) {
      result.errors.forEach((error) => console.error(`${error.code}: ${error.message}`));
      process.exitCode = 1;
    } else console.log(`QA KNOWLEDGE CHECK: PASS (${result.stats.requirements} requirements, ${result.stats.coverageScenarios} scenarios)`);
  } else {
    if (!deltaPath) throw new Error(`${command} requires a delta file`);
    const delta = JSON.parse(fs.readFileSync(path.resolve(deltaPath), "utf8"));
    const root = path.resolve(__dirname, "..");
    const documents = loadLedgers(root);
    const plan = planKnowledgeDelta(documents, delta);
    const applicationErrors = validateDeltaApplication(root, documents, delta);
    if (applicationErrors.length) {
      applicationErrors.forEach((error) => console.error(`${error.code}: ${error.message}`));
      process.exitCode = 1;
    } else if (command === "validate-delta") console.log("QA KNOWLEDGE DELTA: PASS");
    else if (command === "plan") console.log(JSON.stringify(plan, null, 2));
    else if (command === "apply") {
      if (plan.operations.some((operation) => operation.operation === "manual")) throw new Error("test_case_changes require an explicit reviewed file edit");
      const updated = applyKnowledgeDelta(documents, delta).documents;
      const validation = structuralCheck(root, updated);
      if (validation.errors.length) throw new Error(`resulting ledgers are invalid: ${validation.errors.map((error) => `${error.code}:${error.message}`).join("; ")}`);
      const changedFiles = writeLedgers(root, updated, documents);
      console.log(JSON.stringify({ ...plan, changed_files: changedFiles }, null, 2));
    } else throw new Error(`unknown command: ${command}`);
  }
}

module.exports = {
  applyKnowledgeDelta,
  canonicalize,
  canonicalSha256,
  loadLedgers,
  planKnowledgeDelta,
  structuralCheck,
  validateDeltaApplication,
  validateKnowledgeDelta,
  validateKnowledgeLedgers,
  writeLedgers,
};
