#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-auth-001-exact2-execution-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-auth-001-exact2-execution-reconciliation.schema.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const ORACLE = "docs/knowledge/ef-auth-001-oracle-acceptance.json";
const AUTOMATION12 = "docs/knowledge/automation12-membership-oracle-reconciliation.json";
const RUNTIME29 = "docs/knowledge/runtime29-membership-reconciliation.json";
const EXPECTED_CASES = [
  {
    case_id: "B1-CASE-EF-AUTH-001-01",
    node_id: "tests/test_auth_ef_auth_001_case01.py::test_valid_credentials_return_same_identity_on_protected_readback",
    blob_oid: "acae54b2cb0d6f0b352023c53cfe9af24b98236b",
    tuple: ["typed credential accepted", "same task-owned identity returned", "authority present"],
  },
  {
    case_id: "B1-CASE-EF-AUTH-001-02",
    node_id: "tests/test_auth_ef_auth_001_case02.py::test_invalid_credentials_return_access_denied_without_identity_or_protected_payload",
    blob_oid: "dde355aa9353832617eb1126230b0b74c3e0b6f6",
    tuple: ["ACCESS_DENIED", "no identity returned", "no protected payload returned"],
  },
];
const FIXED_HASHES = {
  automation12: "7398dfde5e65231dde8559bbca823f4b775b5fac781884a9ba741df20f6ae9f7",
  oracle: "ce45a2e6457007f4cf6c5cc3fe61effb5a51567bc95c8747916727aea42f7d79",
  receipt: "5cd73fc2346108a86f9023faa0da75758b8329ced5a1eb694fbaa421a2b72b1b",
  runtime29: "d4d08c88ffcb3c893700a547bdfae525a863637dce61d83ca75b48e4b7b186e2",
};

const sha = (raw) => crypto.createHash("sha256").update(raw).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const resolvePointer = (document, pointer) => {
  if (pointer === "") return document;
  if (typeof pointer !== "string" || !pointer.startsWith("/")) return undefined;
  return pointer.slice(1).split("/").reduce((value, token) => {
    if (value === undefined || value === null) return undefined;
    const key = token.replaceAll("~1", "/").replaceAll("~0", "~");
    return Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined;
  }, document);
};

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT);
  const document = JSON.parse(raw);
  const schemaRaw = readRaw(root, SCHEMA);
  const schema = JSON.parse(schemaRaw);
  const ledger = read(root, LEDGER);
  const source = read(root, SOURCE);
  const oracleRaw = readRaw(root, ORACLE);
  const oracle = JSON.parse(oracleRaw);
  const automationRaw = readRaw(root, AUTOMATION12);
  const runtimeRaw = readRaw(root, RUNTIME29);

  if (raw !== `${JSON.stringify(canonical(document))}\n`) errors.push("exact2 canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("exact2 schema canonical bytes drift");
  errors.push(...validateConstSchema(document, schema).map((error) => `exact2 schema: ${error}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false) errors.push("exact2 closed schema drift");
  if (document.status !== "ACCEPTED_QA_OBSERVATIONAL_RUNTIME_TERMINAL_NOT_PRODUCT_VERDICT") errors.push("exact2 status drift");
  if (document.membership?.behavior_id !== "EF-AUTH-001" || !same(document.membership.case_ids, EXPECTED_CASES.map((item) => item.case_id)) || !same(document.membership.node_ids, EXPECTED_CASES.map((item) => item.node_id)) || !same(document.membership.automation_behavior_ids, ["EF-AUTH-001"])) errors.push("exact2 membership drift");
  for (const [index, expected] of EXPECTED_CASES.entries()) {
    const row = document.execution?.cases?.[index];
    const accepted = document.accepted_cases?.[index];
    const expectedPointer = `/authority_rows/${index}`;
    const oracleCase = resolvePointer(oracle, accepted?.oracle_artifact_pointer);
    if (!row || row.case_id !== expected.case_id || row.node_id !== expected.node_id || row.blob_oid !== expected.blob_oid || row.result !== "PASS" || row.runtime_credit !== 1) errors.push(`exact2 case result drift ${expected.case_id}`);
    if (!accepted || accepted.case_id !== expected.case_id || accepted.oracle_artifact_pointer !== expectedPointer || !same(accepted.expected_tuple, expected.tuple) || accepted.product_oracle_status !== "PROVEN_EXPECTED") errors.push(`exact2 accepted tuple drift ${expected.case_id}`);
    if (!oracleCase || oracleCase !== oracle.authority_rows?.[index] || oracleCase.case_id !== accepted?.case_id || oracleCase.product_oracle_status !== accepted?.product_oracle_status || !same(oracleCase.accepted_expected_tuple, accepted?.expected_tuple)) errors.push(`exact2 oracle pointer relation drift ${expected.case_id}`);
  }
  const evidence = document.execution?.evidence;
  const receiptRef = evidence?.receipt_path;
  const receiptPath = typeof receiptRef === "string" ? path.resolve(root, receiptRef) : "";
  const evidenceRoot = receiptPath ? path.dirname(receiptPath) : "";
  const manifestPath = path.join(evidenceRoot, "manifest.json");
  if (!receiptPath || !fs.existsSync(receiptPath) || sha(fs.readFileSync(receiptPath)) !== evidence?.receipt_sha256 || evidence?.receipt_sha256 !== FIXED_HASHES.receipt || !fs.existsSync(manifestPath) || sha(fs.readFileSync(manifestPath)) !== evidence?.manifest_sha256 || evidence?.ceiling !== "CONTROLLER_OBSERVED_TERMINAL_SUMMARY" || evidence?.raw_log_available !== false || evidence?.timestamps_available !== false || evidence?.working_directory_available !== false) errors.push("exact2 evidence ceiling/hash drift");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.status !== "READY_FOR_INDEPENDENT_REVIEW" || manifest.package_id !== "EF-AUTH-001-EXACT2-RUNTIME-EVIDENCE-A812EF0" || manifest.files?.length !== 5 || manifest.files.some((item) => {
      const target = path.join(evidenceRoot, item.path || "");
      return !fs.existsSync(target) || fs.statSync(target).size !== item.bytes || sha(fs.readFileSync(target)) !== item.sha256;
    })) errors.push("exact2 evidence manifest closure drift");
  }
  if (document.execution?.attempt_count !== 1 || document.execution?.retry_count !== 0 || document.execution?.executed_count !== 2 || document.execution?.passed_count !== 2 || document.execution?.failed_count !== 0 || document.execution?.run_id !== null || document.execution?.run_identity_status !== "NOT_MATERIALIZED") errors.push("exact2 execution/no-retry drift");
  if (document.framework?.content_commit !== "a812ef059595c63c9c3100a203f36c39b89e9cac" || document.framework?.clean_delivered_commit !== "324c8e075fd1d986fdd59d1dc763f83b7bcad87c") errors.push("exact2 framework commit drift");
  if (sha(oracleRaw) !== FIXED_HASHES.oracle || sha(automationRaw) !== FIXED_HASHES.automation12 || sha(runtimeRaw) !== FIXED_HASHES.runtime29) errors.push("exact2 historical/oracle input drift");
  const expectedMetrics = {
    after: { automation_eligible_coverage: { denominator: 12, numerator: 2 }, runtime_terminal_coverage: { denominator: 29, numerator: 2 } },
    before: { automation_eligible_coverage: { denominator: 12, numerator: 1 }, runtime_terminal_coverage: { denominator: 29, numerator: 0 } },
    delta: { automation_eligible_coverage: 1, product_credit: 0, runtime_terminal_coverage: 2 },
  };
  if (!same(document.metrics, expectedMetrics)) errors.push("exact2 metric delta drift");
  if (!same(document.authority?.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" }) || document.authority?.parent_oracle_inheritance_allowed !== false || document.authority?.client_close_is_jwt_revoke !== false || document.authority?.cleanup_limit_is_observational_blocker !== false || document.authority?.no_retry !== true) errors.push("exact2 Product/inheritance/cleanup boundary drift");
  if (ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.automation_eligible_coverage?.denominator !== 12 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || ledger.metrics?.runtime_terminal_coverage?.denominator !== 29 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("exact2 historical/current successor ledger metric/Product drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.inventory_classification?.numerator !== 171 || ledger.metrics?.powerpoint_qa_mapping?.numerator !== 52 || ledger.metrics?.powerpoint_product_parity?.numerator !== 0 || ledger.metrics?.docs_ownership_sync?.numerator !== 161) errors.push("exact2 unchanged metric drift");
  const artifactSha = sha(raw);
  const schemaSha = sha(schemaRaw);
  const relation = { artifact: ARTIFACT, artifact_sha256: artifactSha, automation_behavior_ids: ["EF-AUTH-001"], automation_metric_delta: 1, case_ids: EXPECTED_CASES.map((item) => item.case_id), node_ids: EXPECTED_CASES.map((item) => item.node_id), product_credit_delta: 0, runtime_metric_delta: 2, schema: SCHEMA, schema_sha256: schemaSha };
  const ledgerRow = ledger.behaviors.find((item) => item.behavior_id === "EF-AUTH-001");
  const sourceRow = source.rows?.["EF-AUTH-001"]?.accepted_record;
  if (!same(ledger.provenance?.ef_auth_001_exact2_execution_reconciliation, relation) || !same(source.provenance?.ef_auth_001_exact2_execution_reconciliation, relation) || !same(ledgerRow?.exact2_execution_reconciliation, relation) || !same(sourceRow?.exact2_execution_reconciliation, relation)) errors.push("exact2 synchronized backlink drift");
  const runtimeExecutionHistory = {
    current_successor: { artifact: ARTIFACT, case_ids: EXPECTED_CASES.map((item) => item.case_id), denominator: 29, numerator: 2, result: "PASS_EXACT2", runtime_credit: 2 },
    historical_snapshot: { artifact: RUNTIME29, denominator: 29, numerator: 0, runtime_credit: 0, sha256: FIXED_HASHES.runtime29 },
    interpretation: { cleanup_limitation_preserved: true, historical_snapshot_rewritten: false, parent_oracle_inheritance_allowed: false, product_credit: 0, product_verdict: "NOT_ISSUED" },
  };
  if (!same(ledgerRow?.runtime_execution_history, runtimeExecutionHistory) || !same(sourceRow?.runtime_execution_history, runtimeExecutionHistory) || !same(ledgerRow?.runtime_execution_history, sourceRow?.runtime_execution_history) || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" }) || ledgerRow?.cleanup_testability?.blocker_preserved_separately !== true || sourceRow?.cleanup_testability?.blocker_preserved_separately !== true) errors.push("exact2 historical/current runtime narrative drift");
  const expectedLinkage = {
    next_action: "advance to next accepted exact-case oracle/automation batch",
    residual_risk: "exact2 observational runtime issued and credited for 2 cases; Product verdict remains NOT_ISSUED; cleanup limitation remains separately tracked",
  };
  const staleLinkagePhrases = ["independent review then runtime identity binding", "runtime and Product verdict are not issued"];
  const linkageValues = [ledgerRow?.linkage?.next_action, ledgerRow?.linkage?.residual_risk, sourceRow?.linkage?.next_action, sourceRow?.linkage?.residual_risk];
  if (ledgerRow?.linkage?.next_action !== expectedLinkage.next_action || ledgerRow?.linkage?.residual_risk !== expectedLinkage.residual_risk || sourceRow?.linkage?.next_action !== expectedLinkage.next_action || sourceRow?.linkage?.residual_risk !== expectedLinkage.residual_risk || staleLinkagePhrases.some((phrase) => linkageValues.some((value) => typeof value === "string" && value.includes(phrase)))) errors.push("exact2 current linkage narrative drift");
  if (sourceRow?.product_oracle_status !== "UNKNOWN" || sourceRow?.credit_allowed !== false || sourceRow?.product_verdict_allowed !== false || sourceRow?.nested_cases?.some((item) => item.scenario_oracle_inheritance !== false)) errors.push("exact2 parent oracle inheritance drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) {
    for (const error of errors) console.error(`EF-AUTH-001 EXACT2 ERROR: ${error}`);
    process.exitCode = 1;
  } else console.log("EF-AUTH-001 EXACT2 EXECUTION RECONCILIATION: PASS");
}

module.exports = { validateFile };
