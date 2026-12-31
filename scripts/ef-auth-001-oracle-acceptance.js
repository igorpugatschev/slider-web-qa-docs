#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(process.argv[2] && process.argv[2] !== "--write" ? process.argv[2] : path.join(__dirname, ".."));
const WRITE = process.argv.includes("--write");
const ARTIFACT = "docs/knowledge/ef-auth-001-oracle-acceptance.json";
const SCHEMA = "docs/knowledge/ef-auth-001-oracle-acceptance.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const REVIEWED_PACKAGE_SHA256 = "7e8d0af2b011180549963c2030e30063266379a41fd2cb8fae0ad2e09df16c9d";
const ACCEPTANCE_RECEIPT_SHA256 = "f79711c47fff65574b65ced7191863e2369a33a9eab261f4cab47073b50b97d6";
const PRIOR_SOURCE_INDEX_SHA256 = "37273ea44451954a0e80f919cc9042953e74fa1d0a13053398b75bae69536ed8";
const EXPECTED_SOURCE_BINDING_REWRITES = 1197;
const ARTIFACT_SHA256 = "ce45a2e6457007f4cf6c5cc3fe61effb5a51567bc95c8747916727aea42f7d79";
const SCHEMA_SHA256 = "dc486c67d535d8439387e4a0063be9c70cf803d205e861eb683a85cc352b2536";

const canonical = (value) => Array.isArray(value)
  ? value.map(canonical)
  : value && typeof value === "object"
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]))
    : value;
const bytes = (value) => `${JSON.stringify(canonical(value))}\n`;
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const writeJson = (file, value) => fs.writeFileSync(path.join(ROOT, file), bytes(value));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));

function expectedArtifact() {
  return {
    acceptance: {
      authority_kind: "EXPLICIT_USER_ACCEPTANCE",
      behavior_id: "EF-AUTH-001",
      exact_case_ids: ["B1-CASE-EF-AUTH-001-01", "B1-CASE-EF-AUTH-001-02"],
      receipt_id: "EF-AUTH-001-ORACLE-ACCEPTANCE-54B4051",
      selected_choice_id: "ACCEPT_EXACT_CASE_ORACLE_TUPLES",
      status: "ACCEPTED_DURABLE_QA_AUTHORITY",
    },
    authority_rows: [
      {
        accepted_expected_tuple: ["typed credential accepted", "same task-owned identity returned", "authority present"],
        case_id: "B1-CASE-EF-AUTH-001-01",
        credit_allowed: true,
        immediate_credit_allowed: false,
        product_oracle_status: "PROVEN_EXPECTED",
        product_verdict_boundary: {
          allowed: true,
          condition: "ONLY_AFTER_SEPARATELY_AUTHORIZED_CASE_EXECUTION_AGAINST_ACCEPTED_TUPLE",
          current_overall_product_verdict: "NOT_ISSUED",
        },
        provenance: {
          authority: "ACCEPTED_EXPLICIT_USER_AUTHORITY",
          acceptance_receipt_sha256: ACCEPTANCE_RECEIPT_SHA256,
          reviewed_package_sha256: REVIEWED_PACKAGE_SHA256,
        },
        scenario_oracle_inheritance: false,
      },
      {
        accepted_expected_tuple: ["ACCESS_DENIED", "no identity returned", "no protected payload returned"],
        case_id: "B1-CASE-EF-AUTH-001-02",
        credit_allowed: true,
        immediate_credit_allowed: false,
        product_oracle_status: "PROVEN_EXPECTED",
        product_verdict_boundary: {
          allowed: true,
          condition: "ONLY_AFTER_SEPARATELY_AUTHORIZED_CASE_EXECUTION_AGAINST_ACCEPTED_TUPLE",
          current_overall_product_verdict: "NOT_ISSUED",
        },
        provenance: {
          authority: "ACCEPTED_EXPLICIT_USER_AUTHORITY",
          acceptance_receipt_sha256: ACCEPTANCE_RECEIPT_SHA256,
          reviewed_package_sha256: REVIEWED_PACKAGE_SHA256,
        },
        scenario_oracle_inheritance: false,
      },
    ],
    cleanup_testability: {
      blocker_classification: "PRODUCT_TESTABILITY_CLEANUP_ENDPOINT_ABSENT",
      blocker_preserved_separately: true,
      executable_public_cleanup: false,
      failure_disposition: "BLOCKED",
      no_product_bug_claim: true,
      required_action: "logout/revoke task session and close isolated client/context",
      source_sha: "f7e37f2975d6337e15a4b0d67a4205d2d4400220",
      unlock_condition: "accepted public logout/revoke contract or permitted QA-owned teardown seam with old-token invalidation read-back",
    },
    immediate_effects: {
      automation_credit_delta: 0,
      product_credit_delta: 0,
      product_verdict: "NOT_ISSUED",
      runtime_credit_delta: 0,
      runtime_executed: false,
    },
    metrics: {
      after: {
        accepted_test_design: { denominator: 171, numerator: 171 },
        automation_eligible_coverage: { denominator: 12, numerator: 1 },
        docs_ownership_sync: { denominator: 161, numerator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" },
        inventory_classification: { denominator: 171, numerator: 171 },
        oracle_provenance: { denominator: 171, numerator: 103 },
        powerpoint_product_parity: { denominator: 52, numerator: 0 },
        powerpoint_qa_mapping: { denominator: 52, numerator: 52 },
        runtime_terminal_coverage: { denominator: 29, numerator: 0 },
      },
      before: {
        accepted_test_design: { denominator: 171, numerator: 171 },
        automation_eligible_coverage: { denominator: 12, numerator: 1 },
        docs_ownership_sync: { denominator: 161, numerator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" },
        inventory_classification: { denominator: 171, numerator: 171 },
        oracle_provenance: { denominator: 171, numerator: 103 },
        powerpoint_product_parity: { denominator: 52, numerator: 0 },
        powerpoint_qa_mapping: { denominator: 52, numerator: 52 },
        runtime_terminal_coverage: { denominator: 29, numerator: 0 },
      },
      delta: {
        accepted_test_design: 0,
        automation_eligible_coverage: 0,
        docs_ownership_sync: 0,
        inventory_classification: 0,
        oracle_provenance: 0,
        powerpoint_product_parity: 0,
        powerpoint_qa_mapping: 0,
        runtime_terminal_coverage: 0,
      },
    },
    provenance: {
      accepted_source_sha: "f7e37f2975d6337e15a4b0d67a4205d2d4400220",
      acceptance_receipt_sha256: ACCEPTANCE_RECEIPT_SHA256,
      docs_base_sha: "2eb27b38239711060d38de2dcf00d463c1b6e97f",
      reviewed_package_sha256: REVIEWED_PACKAGE_SHA256,
    },
    parent_scenario_authority: {
      credit_allowed: false,
      product_oracle_status: "UNKNOWN",
      product_verdict_allowed: false,
      provenance_oracle: "UNKNOWN",
      verdict_boundary_present: false,
    },
    scenario_authority: {
      immediate_scenario_credit: false,
      scenario_id: "B1-SCN-EF-AUTH-001",
      scenario_oracle_inheritance: false,
    },
    schema_version: "ef-auth-001-oracle-acceptance-v1",
    status: "ACCEPTED_EXACT_CASE_ORACLE_NOT_EXECUTED",
  };
}

function schemaFor(value) {
  if (Array.isArray(value)) return { const: value, type: "array" };
  if (value && typeof value === "object") {
    const properties = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, schemaFor(child)]));
    return { additionalProperties: false, properties, required: Object.keys(value), type: "object" };
  }
  return { const: value, type: value === null ? "null" : typeof value };
}

function expectedSchema() {
  return { $schema: "https://json-schema.org/draft/2020-12/schema", ...schemaFor(expectedArtifact()) };
}

function backlink(artifactSha, schemaSha) {
  return {
    artifact: ARTIFACT,
    artifact_sha256: artifactSha,
    behavior_id: "EF-AUTH-001",
    exact_case_ids: ["B1-CASE-EF-AUTH-001-01", "B1-CASE-EF-AUTH-001-02"],
    product_credit_delta: 0,
    product_verdict: "NOT_ISSUED",
    reviewed_package_sha256: REVIEWED_PACKAGE_SHA256,
    runtime_credit_delta: 0,
    schema: SCHEMA,
    schema_sha256: schemaSha,
    user_acceptance_receipt_sha256: ACCEPTANCE_RECEIPT_SHA256,
  };
}

function applyAcceptance(source, ledger, binding) {
  const accepted = source.rows["EF-AUTH-001"].accepted_record;
  accepted.product_oracle_status = "UNKNOWN";
  accepted.credit_allowed = false;
  delete accepted.immediate_credit_allowed;
  accepted.product_verdict_allowed = false;
  delete accepted.product_verdict_boundary;
  accepted.provenance.oracle = "UNKNOWN";
  accepted.independent_expected_evidence = "exact accepted tuple per nested case; execution still separately authorized";
  accepted.oracle_acceptance = binding;
  accepted.cleanup_testability = expectedArtifact().cleanup_testability;
  accepted.automation.reason = "accepted exact-case oracle permits a source-contract probe; no automation/runtime/Product credit before separately authorized execution";
  accepted.automation.unlock_condition = "satisfied by exact2 execution reconciliation; cleanup limitation remains separately tracked";
  for (const [index, row] of accepted.nested_cases.entries()) {
    const authority = expectedArtifact().authority_rows[index];
    row.product_oracle_status = "PROVEN_EXPECTED";
    row.credit_allowed = true;
    row.immediate_credit_allowed = false;
    row.product_verdict_allowed = true;
    row.product_verdict_boundary = authority.product_verdict_boundary;
    row.provenance.oracle = "ACCEPTED_EXPLICIT_USER_AUTHORITY";
    row.accepted_expected_tuple = authority.accepted_expected_tuple;
    row.oracle_acceptance = binding;
    row.scenario_oracle_inheritance = false;
  }
  source.provenance.ef_auth_001_oracle_acceptance = binding;

  const behavior = ledger.behaviors.find((row) => row.behavior_id === "EF-AUTH-001");
  behavior.oracle_acceptance = binding;
  behavior.cleanup_testability = expectedArtifact().cleanup_testability;
  behavior.linkage.next_action = "advance to next accepted exact-case oracle/automation batch";
  behavior.linkage.residual_risk = "exact2 observational runtime issued and credited for 2 cases; Product verdict remains NOT_ISSUED; cleanup limitation remains separately tracked";
  ledger.provenance.ef_auth_001_oracle_acceptance = binding;
}

function refreshExactSourceBindings(value, sourceSha) {
  if (Array.isArray(value)) return value.reduce((count, child) => count + refreshExactSourceBindings(child, sourceSha), 0);
  if (!value || typeof value !== "object") return 0;
  let changed = 0;
  if (value.path === SOURCE && typeof value.property === "string" && value.property.startsWith("/") && value.sha256 === PRIOR_SOURCE_INDEX_SHA256) {
    value.sha256 = sourceSha;
    changed += 1;
  }
  return changed + Object.values(value).reduce((count, child) => count + refreshExactSourceBindings(child, sourceSha), 0);
}

function countExactSourceBindings(value, sourceSha) {
  if (Array.isArray(value)) return value.reduce((count, child) => count + countExactSourceBindings(child, sourceSha), 0);
  if (!value || typeof value !== "object") return 0;
  const here = value.path === SOURCE && typeof value.property === "string" && value.property.startsWith("/") && value.sha256 === sourceSha ? 1 : 0;
  return here + Object.values(value).reduce((count, child) => count + countExactSourceBindings(child, sourceSha), 0);
}

function validateFile(root = ROOT) {
  const errors = [];
  const artifactRaw = fs.readFileSync(path.join(root, ARTIFACT), "utf8");
  const schemaRaw = fs.readFileSync(path.join(root, SCHEMA), "utf8");
  const artifact = JSON.parse(artifactRaw);
  const schema = JSON.parse(schemaRaw);
  const source = JSON.parse(fs.readFileSync(path.join(root, SOURCE), "utf8"));
  const ledger = JSON.parse(fs.readFileSync(path.join(root, LEDGER), "utf8"));
  if (artifactRaw !== bytes(artifact) || schemaRaw !== bytes(schema)) errors.push("canonical bytes drift");
  if (!same(artifact, expectedArtifact())) errors.push("accepted artifact semantic drift");
  if (!same(schema, expectedSchema()) || schema.additionalProperties !== false) errors.push("closed schema drift");
  const artifactSha = sha256(artifactRaw), schemaSha = sha256(schemaRaw);
  if (artifactSha !== ARTIFACT_SHA256) errors.push("immutable artifact hash drift");
  if (schemaSha !== SCHEMA_SHA256) errors.push("immutable schema hash drift");
  const binding = backlink(artifactSha, schemaSha);
  const accepted = source.rows?.["EF-AUTH-001"]?.accepted_record;
  const behavior = ledger.behaviors?.find((row) => row.behavior_id === "EF-AUTH-001");
  if (!accepted || !behavior || !same(source.provenance?.ef_auth_001_oracle_acceptance, binding) || !same(ledger.provenance?.ef_auth_001_oracle_acceptance, binding) || !same(accepted.oracle_acceptance, binding) || !same(behavior.oracle_acceptance, binding)) errors.push("synchronized backlink drift");
  if (accepted?.product_oracle_status !== "UNKNOWN" || accepted?.credit_allowed !== false || Object.hasOwn(accepted || {}, "immediate_credit_allowed") || accepted?.product_verdict_allowed !== false || Object.hasOwn(accepted || {}, "product_verdict_boundary") || accepted?.provenance?.oracle !== "UNKNOWN") errors.push("parent scenario authority drift");
  if (accepted?.nested_cases?.length !== 2) errors.push("exact case cardinality drift");
  for (const [index, row] of (accepted?.nested_cases || []).entries()) {
    const authority = expectedArtifact().authority_rows[index];
    if (row.case_id !== authority.case_id || !same(row.accepted_expected_tuple, authority.accepted_expected_tuple) || row.product_oracle_status !== "PROVEN_EXPECTED" || row.credit_allowed !== true || row.immediate_credit_allowed !== false || row.product_verdict_allowed !== true || row.scenario_oracle_inheritance !== false || row.provenance?.oracle !== "ACCEPTED_EXPLICIT_USER_AUTHORITY") errors.push(`exact case authority drift ${row.case_id || index}`);
  }
  if (!same(accepted?.cleanup_testability, expectedArtifact().cleanup_testability) || !same(behavior?.cleanup_testability, expectedArtifact().cleanup_testability)) errors.push("cleanup blocker separation drift");
  if (accepted?.automation12_oracle_reconciliation?.accepted_case_oracle_status !== "UNKNOWN" || accepted?.automation12_oracle_reconciliation?.accepted_case_credit_allowed !== false) errors.push("historical automation12 authority drift");
  const expectedCurrentMetrics = structuredClone(expectedArtifact().metrics.after);
  expectedCurrentMetrics.automation_eligible_coverage = { denominator: 12, numerator: 3 };
  expectedCurrentMetrics.runtime_terminal_coverage = { denominator: 29, numerator: 5 };
  for (const [key, value] of Object.entries(expectedCurrentMetrics)) if (!same(ledger.metrics?.[key], value)) errors.push(`current successor metric drift ${key}`);
  const sourceSha = sha256(fs.readFileSync(path.join(root, SOURCE)));
  if (ledger.provenance?.durable_source_index?.sha256 !== sourceSha || countExactSourceBindings(ledger, sourceSha) !== EXPECTED_SOURCE_BINDING_REWRITES || countExactSourceBindings(ledger, PRIOR_SOURCE_INDEX_SHA256) !== 0) errors.push("source-index basis regeneration drift");
  if (ledger.product?.verdict !== "NOT_ISSUED" || ledger.product?.credit !== 0 || ledger.product?.pass !== false) errors.push("Product overclaim");
  return errors;
}

if (WRITE) {
  const artifact = expectedArtifact(), schema = expectedSchema();
  writeJson(ARTIFACT, artifact);
  writeJson(SCHEMA, schema);
  const artifactSha = sha256(bytes(artifact)), schemaSha = sha256(bytes(schema));
  const source = readJson(SOURCE), ledger = readJson(LEDGER);
  applyAcceptance(source, ledger, backlink(artifactSha, schemaSha));
  const sourceSha = sha256(bytes(source));
  const changed = refreshExactSourceBindings(ledger, sourceSha);
  if (changed !== EXPECTED_SOURCE_BINDING_REWRITES) throw new Error(`expected ${EXPECTED_SOURCE_BINDING_REWRITES} exact source binding rewrites, got ${changed}`);
  ledger.provenance.durable_source_index.sha256 = sourceSha;
  writeJson(SOURCE, source);
  writeJson(LEDGER, ledger);
  console.log(JSON.stringify({ artifact_sha256: artifactSha, schema_sha256: schemaSha }));
} else if (require.main === module) {
  const errors = validateFile();
  if (errors.length) {
    for (const error of errors) console.error(`EF-AUTH-001 ORACLE ERROR: ${error}`);
    process.exitCode = 1;
  } else console.log("EF-AUTH-001 ORACLE ACCEPTANCE: PASS");
}

module.exports = { validateFile };
