#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-err-003-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-err-003-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_ID = "B7-CASE-EF-ERR-003-01-TESTABILITY";
const FIXED = Object.freeze({
  arbitration: "bdc364ef84dfb505a6c5454159c7bd56ecd17cb98df88d27e35bff79159892ae",
  packageSchema: "de13f32b325592e59cc9b93b74e6039568b4924e2ba1028efa1063099592be75",
  validator: "3761599ef63c994c665c8627a672607e5422c5ebcf9f185dd06178582835cda0",
  adversarials: "ec30ec2a57752faf5ade6fe8f0e3a0725fbc999d2835011d31fdc138e14ecc7c",
  manifest: "eb38f127f40678272b5eb7685211b740eca6d7f2f65220b2e9b790ecaee2e31b",
  contextGate: "bb9f88b6edf1441992f5b1846948f31c7af1604a2a47421ea478c79d04aab80a",
  sourceSurface: "d91ffc01b1a2951f145494264057fd5f7c67188e7d6969ca2f4af53e375fc099",
  adjacentTests: "8e8ea28c2de025cc2133d478d86cf81c6f2fae95155ede24d959cda659d5e652",
  nonClaims: "6a9160469298ef30064389a559f43d47e190b954afe148ecf8463e5817c46122",
  relocation: "6dbb8292361cf41bf982821cf9322ce0454992207ebe925ef79bcb123a743906",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const semanticSha = (value) => sha(JSON.stringify(canonical(value)));
const relation = (artifactSha, schemaSha) => ({
  adjacent_tests_sha256: FIXED.adjacentTests,
  adversarials_sha256: FIXED.adversarials,
  arbitration_sha256: FIXED.arbitration,
  artifact: ARTIFACT,
  artifact_sha256: artifactSha,
  case_ids: [CASE_ID],
  credit_allowed: false,
  inventory_classification: "TERMINAL",
  inventory_disposition: "GAP",
  manifest_sha256: FIXED.manifest,
  oracle_metric_delta: 0,
  product_credit_delta: 0,
  product_verdict: "NOT_ISSUED",
  schema: SCHEMA,
  schema_sha256: schemaSha,
  source_equivalence: false,
  source_surface_sha256: FIXED.sourceSurface,
  validator_sha256: FIXED.validator,
});

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT);
  const artifact = JSON.parse(raw);
  const schemaRaw = readRaw(root, SCHEMA);
  const schema = JSON.parse(schemaRaw);
  const source = read(root, SOURCE);
  const ledger = read(root, LEDGER);
  if (raw !== `${JSON.stringify(canonical(artifact))}\n`) errors.push("artifact canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("schema canonical bytes drift");
  errors.push(...validateConstSchema(artifact, schema).map((item) => `schema: ${item}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false || !Object.hasOwn(schema, "const")) errors.push("closed schema drift");
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-err-003-current-surface-reconciliation-v1") errors.push("status/version drift");
  if (!same(artifact.accepted_case, { behavior_id: "EF-ERR-003", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", scenario_oracle_inheritance: false })) errors.push("case authority drift");
  if (!same(artifact.authority, { automation_mapping_created: false, exact_case_mapping_created: false, parent_oracle_inheritance_allowed: false, parent_product_oracle_status: "UNKNOWN", product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, runtime_executed: false, source_equivalence: false })) errors.push("product authority or mapping drift");
  if (semanticSha(artifact.context_gate_v1) !== FIXED.contextGate || semanticSha(artifact.source_surface) !== FIXED.sourceSurface) errors.push("source surface seam drift");
  if (semanticSha(artifact.adjacent_tests) !== FIXED.adjacentTests || artifact.adjacent_tests?.flask?.path !== null || artifact.adjacent_tests?.flask?.result !== "RESULT_MISSING") errors.push("adjacent Flask RESULT_MISSING drift");
  if (semanticSha(artifact.non_claims) !== FIXED.nonClaims || Object.values(artifact.non_claims || {}).some((value) => value !== false)) errors.push("non-claim or mapping inference drift");
  if (semanticSha(artifact.relocation) !== FIXED.relocation) errors.push("relocation provenance drift");
  if (!same(artifact.durable_guards, { adjacent_flask_result: "RESULT_MISSING", adjacent_test_exact_mapping: "FORBIDDEN", source_surface_to_oracle_inference: "FORBIDDEN" })) errors.push("inference prohibition drift");
  if (!same(artifact.evidence, { adversarial_count: 18, adversarials_sha256: FIXED.adversarials, arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/ef-err-003-current-cycle-arbitration", package_schema_sha256: FIXED.packageSchema, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  const metrics = { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } };
  if (!same(artifact.inventory, { classification: "TERMINAL", disposition: "GAP", preserved: true }) || !same(artifact.metrics, metrics)) errors.push("metric or inventory drift");
  const artifactSha = sha(raw);
  const schemaSha = sha(schemaRaw);
  const expectedRelation = relation(artifactSha, schemaSha);
  const sourceRow = source.rows?.["EF-ERR-003"]?.accepted_record;
  const ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-ERR-003");
  if (sourceRow?.provenance?.oracle?.status !== "UNKNOWN" || Object.hasOwn(sourceRow || {}, "product_oracle_status") || Object.hasOwn(sourceRow || {}, "credit_allowed") || Object.hasOwn(sourceRow || {}, "product_verdict_allowed") || ledgerRow?.scenario?.oracle?.status !== "UNKNOWN") errors.push("parent oracle preservation drift");
  const nested = sourceRow?.nested_cases;
  if (!Array.isArray(nested) || nested.length !== 1 || !same(nested[0] && { behavior_id: nested[0].behavior_id, case_id: nested[0].case_id, credit_allowed: nested[0].credit_allowed, product_oracle_status: nested[0].product_oracle_status, product_verdict_allowed: nested[0].product_verdict_allowed, provenance: nested[0].provenance, scenario_id: nested[0].scenario_id, scenario_oracle_inheritance: nested[0].scenario_oracle_inheritance }, { behavior_id: "EF-ERR-003", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: { oracle: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", requirement: "INFERRED", source: "CONFIRMED" }, scenario_id: "B7-SCN-EF-ERR-003", scenario_oracle_inheritance: false })) errors.push("nested case status drift");
  if (!same(nested?.[0]?.current_surface_oracle_reconciliation, expectedRelation) || !same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_err_003_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_err_003_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) { for (const error of errors) console.error(`EF-ERR-003 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; }
  else console.log("EF-ERR-003 CURRENT SURFACE RECONCILIATION: PASS");
}

module.exports = { validateFile };
