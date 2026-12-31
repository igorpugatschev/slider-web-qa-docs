#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-auth-003-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-auth-003-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_IDS = ["B1-CASE-EF-AUTH-003-01", "B1-CASE-EF-AUTH-003-02"];
const FIXED = Object.freeze({
  arbitration: "3e1e887ef4b24ace33141dd68471d9c17d517cb3ffc8f6225b514a26e02f325e",
  schema: "5f8f32ec35a4a5a5b5a818d1e13910d651f6bb335c514d0dab2a34a8f6ab9ce5",
  manifest: "0b1b9a4846144684758750c179a44faaf656f5bc178d0e3d42f64cf800684ed9",
  results: "5c57685594f764c17c7d02e1468925b159a254acdea19eed9efb0a542080e018",
  validator: "9dd8dfa30cbabee3bf00d500b8bca2756ac6eca2809ad4b9c3c62afe38e2988f",
  receipts: "565bd4e78aa2e192c73bbc6d11c1be53976bbc1582eccde5f5ffd394f6655c06",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const relation = (artifactSha, schemaSha) => ({ artifact: ARTIFACT, artifact_sha256: artifactSha, arbitration_sha256: FIXED.arbitration, case_ids: CASE_IDS, credit_allowed: false, inventory_classification: "TERMINAL", inventory_disposition: "GAP", manifest_sha256: FIXED.manifest, oracle_metric_delta: 0, package_inventory_status: "ORACLE_REQUIRED", product_credit_delta: 0, product_verdict: "NOT_ISSUED", receipt_set_sha256: FIXED.receipts, results_sha256: FIXED.results, schema: SCHEMA, schema_sha256: schemaSha, source_equivalence: false, validator_sha256: FIXED.validator });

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
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false || !Object.hasOwn(schema, "const")) errors.push("closed schema drift");
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-auth-003-current-surface-reconciliation-v1") errors.push("status/version drift");
  const expectedCases = CASE_IDS.map((case_id) => ({ case_id, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", scenario_oracle_inheritance: false }));
  if (!same(artifact.accepted_cases, expectedCases.map((item, index) => ({ ...item, expected_evidence: index === 0 ? "one re-auth marker; canvas absent; mutation=0" : "same identity; protected shell available" })))) errors.push("case authority drift");
  if (!same(artifact.authority, { parent_oracle_inheritance_allowed: false, product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, source_equivalence: false })) errors.push("product authority drift");
  if (!same(artifact.route_divergence, { deployed_route_product_oracle: false, editor_expired_session_redirect: "/sign_in?page=dashboard", flask_public_login_route: "/sign_in", framework_public_login_candidate: "/auth/login", relationship: "divergent-surfaces-no-source-equivalence" })) errors.push("route divergence drift");
  if (!same(artifact.candidates?.api_invalid_bearer, { classification: "CHARACTERIZATION_ONLY", credit_allowed: false, exact2_mapping: false, invalid_session_technique: "synthetic-invalid-bearer-in-new-client-without-cookies", method: "GET", path: "/api/v1/dashboard/presentation", query: "page=1&limit=1&title=my", response_observations: ["HTTP status", "typed error shape", "absence of protected payload"], runtime_authorization: "NOT_GRANTED", server_mutation_allowed: false }) || !same(artifact.candidates?.ui_reauth, { account_disposability_proven: false, classification: "CHARACTERIZATION_ONLY", cleanup: "public-logout-then-context-close-if-runtime-is-authorized", credit_allowed: false, credentials_source: "existing-test-account-fixture-without-secret-export", entry_route: "/auth/login", exact2_mapping: false, observable_readbacks: ["one POST /api/v1/auth/login", "GET /api/v1/user", "dashboard navigation"], runtime_authorization: "NOT_GRANTED", semantic_controls: ["Электронная почта", "Пароль", "Попробовать"], task_owned_browser_context: true })) errors.push("characterization candidate drift");
  if (!same(artifact.prohibitions, { adjacent_test_exact_mapping: "FORBIDDEN", local_storage_mutation: "FORBIDDEN", parent_inheritance: "FORBIDDEN", product_credit: "FORBIDDEN", server_session_mutation: "FORBIDDEN", source_equivalence: "FORBIDDEN" })) errors.push("mutation/mapping prohibition drift");
  if (!same(artifact.evidence, { arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-20/ef-auth-003-current-surface-arbitration", package_schema_sha256: FIXED.schema, receipt_set_sha256: FIXED.receipts, results_sha256: FIXED.results, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  const metrics = { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } };
  if (!same(artifact.inventory, { accepted_record_classification: "TERMINAL", accepted_record_disposition: "GAP", package_status: "ORACLE_REQUIRED", preserved: true }) || !same(artifact.metrics, metrics)) errors.push("metric or inventory drift");
  const artifactSha = sha(raw); const schemaSha = sha(schemaRaw); const expectedRelation = relation(artifactSha, schemaSha);
  const sourceRow = source.rows?.["EF-AUTH-003"]?.accepted_record;
  const ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-AUTH-003");
  const nestedExpected = expectedCases.map(({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, scenario_oracle_inheritance }) => ({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, scenario_oracle_inheritance }));
  if (sourceRow?.product_oracle_status !== "UNKNOWN" || sourceRow?.provenance?.oracle !== "UNKNOWN" || sourceRow?.credit_allowed !== false || sourceRow?.product_verdict_allowed !== false || ledgerRow?.scenario?.oracle?.status !== "UNKNOWN") errors.push("parent oracle preservation drift");
  if (!same(sourceRow?.nested_cases?.map(({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, scenario_oracle_inheritance }) => ({ case_id, credit_allowed, product_oracle_status, product_verdict_allowed, scenario_oracle_inheritance })), nestedExpected)) errors.push("nested case status drift");
  if (sourceRow?.nested_cases?.some((item) => item.provenance?.oracle !== "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION" || !same(item.current_surface_oracle_reconciliation, expectedRelation))) errors.push("nested accepted QA provenance drift");
  if (!same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_auth_003_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_auth_003_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) { for (const error of errors) console.error(`EF-AUTH-003 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; }
  else console.log("EF-AUTH-003 CURRENT SURFACE RECONCILIATION: PASS");
}

module.exports = { validateFile };
