#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-auth-004-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-auth-004-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_IDS = ["B1-CASE-EF-AUTH-004-01", "B1-CASE-EF-AUTH-004-02"];
const FIXED = Object.freeze({
  arbitration: "90d037f98587a9c5d583d38b83676b1068b7422e6f80ee9f1133c2f224023677",
  schema: "2351da60822e0ab2b0b5dfa163ed422b9102cd78494bbecbc0d92c0064669e15",
  manifest: "b05ed103ab64f2ae48ceb2cf78c7bc728044aed0a6a6d9d3f158b5bd3cf57010",
  validator: "dbfb652d77093fef4bf61f32bc7f9caf94f8d9fbbf79e08776333cfb3b448ca1",
  results: "82d57134b2008ad266066c7160670cf72f0f257ceec393ac1e438796a4f83d32",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const relation = (artifactSha, schemaSha) => ({ artifact: ARTIFACT, artifact_sha256: artifactSha, arbitration_sha256: FIXED.arbitration, case_ids: CASE_IDS, credit_allowed: false, inventory_classification: "TESTABILITY_GAP", manifest_sha256: FIXED.manifest, oracle_metric_delta: 0, product_credit_delta: 0, product_verdict: "NOT_ISSUED", results_sha256: FIXED.results, schema: SCHEMA, schema_sha256: schemaSha, source_equivalence: false, validator_sha256: FIXED.validator });

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT);
  const artifact = JSON.parse(raw);
  const schemaRaw = readRaw(root, SCHEMA);
  const schema = JSON.parse(schemaRaw);
  const sourceRaw = readRaw(root, SOURCE);
  const source = JSON.parse(sourceRaw);
  const ledger = read(root, LEDGER);
  if (raw !== `${JSON.stringify(canonical(artifact))}\n`) errors.push("artifact canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("schema canonical bytes drift");
  errors.push(...validateConstSchema(artifact, schema).map((item) => `schema: ${item}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false) errors.push("closed schema drift");
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-auth-004-current-surface-reconciliation-v1") errors.push("status/version drift");
  if (!same(artifact.accepted_cases?.map(({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, provenance }) => ({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, provenance })), CASE_IDS.map((case_id) => ({ case_id, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION" })))) errors.push("case authority drift");
  if (!same(artifact.authority, { parent_oracle_inheritance_allowed: false, product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, source_equivalence: false })) errors.push("product authority drift");
  if (!same(artifact.current_surface?.editor_v3, { authentication: "Bearer access JWT", backend_handler: "api_v3_library_tree_get", business_license_gate: false, method: "GET", path: "/api/v3/library/tree", request_body: "none", response_shape: "200 JSON success=true with data.tree and data.user_cloud" }) || !same(artifact.current_surface?.legacy_business_gate, { backend_handler: "library__tree", business_license_gate: true, current_editor_client_surface: false, method: "GET", path: "/api/library/tree", relationship_to_v3: "separate-legacy-route-not-source-equivalent" })) errors.push("v3/legacy surface drift");
  if (!same(artifact.prohibitions, { false_exact_mapping: "FORBIDDEN", legacy_business_gate_credit_for_v3: "FORBIDDEN", source_equivalence: "FORBIDDEN" })) errors.push("false mapping prohibition drift");
  if (!same(artifact.evidence, { arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-20/ef-auth-004-current-surface-arbitration", package_schema_sha256: FIXED.schema, results_sha256: FIXED.results, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  if (!same(artifact.inventory, { classification: "TESTABILITY_GAP", preserved: true }) || !same(artifact.metrics, { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } })) errors.push("metric or inventory drift");
  const artifactSha = sha(raw); const schemaSha = sha(schemaRaw); const expectedRelation = relation(artifactSha, schemaSha);
  const sourceRow = source.rows?.["EF-AUTH-004"]?.accepted_record;
  const ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-AUTH-004");
  const expectedCases = CASE_IDS.map((case_id) => ({ case_id, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false }));
  if (sourceRow?.product_oracle_status !== "UNKNOWN" || sourceRow?.credit_allowed !== false || sourceRow?.product_verdict_allowed !== false || sourceRow?.inventory?.disposition !== "TESTABILITY_GAP") errors.push("parent/inventory preservation drift");
  if (!same(sourceRow?.nested_cases?.map(({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed }) => ({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed })), expectedCases)) errors.push("nested case status drift");
  if (sourceRow?.nested_cases?.some((item) => item.provenance?.oracle !== "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION" || item.current_surface_oracle_reconciliation?.artifact !== ARTIFACT)) errors.push("nested accepted QA provenance drift");
  if (!same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_auth_004_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_auth_004_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) { for (const error of errors) console.error(`EF-AUTH-004 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; }
  else console.log("EF-AUTH-004 CURRENT SURFACE RECONCILIATION: PASS");
}

module.exports = { validateFile };
