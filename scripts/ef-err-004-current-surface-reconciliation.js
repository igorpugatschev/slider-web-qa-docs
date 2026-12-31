#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-err-004-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-err-004-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_ID = "B7-CASE-EF-ERR-004-01-TESTABILITY";
const CANDIDATE_IDS = ["CAND-EDITOR-UISTORE-SHOWERROR", "CAND-EDITOR-GIGACHAT-SHOWERROR", "CAND-FLASK-MIDDLEWARE-EXCEPTION", "CAND-FLASK-VLM-EXCEPTION-RESPONSE"];
const FIXED = Object.freeze({
  arbitration: "769cf300e8f51079754dfa0c44b4b9848822a835f66dc971d94258188ac04f11",
  packageSchema: "35e1ea78674fa8f51c8f739046bd2c94eee6ec9c96628cb81532790e96659287",
  validator: "1803f2df6dfdcab1c55a7ec3122dfe55f73870cad5b4da744aaae618f1fafb39",
  results: "8146074d0b4c40ae651e988b44db679f67fbc0852cde6ef851a8e93f29a25367",
  manifest: "bca0362e1c0aeecc9b45ad62d82403e6095196fd8a8dc869d5879d6cac88dc1c",
  adversarialCases: "80c39949792f5e1ed9fa335fbafb24520847a240675d943478fbbcb9cff2af0e",
  receipts: "81da9141755c9d8fe33ae7fb024b9d32eec737daa804665e153c5a955e2bd92b",
  candidateSelection: "cf1d809b58a3e9d13d58086a05825e81abc3abfafa510bdc24413d8494446766",
  prohibitions: "bef4e4d0e99f21eae3b2ba61eb2d3c418bf3f5c5003f9af2f74171c66cbe9ce7",
  repositoryBinding: "5782b783c72b8e95cdc1cc09ce73aca79ed0cc24ae66ead99896a73b51f0f5e6",
  sourceIntelligence: "51ec902ddafe62dd18a50c1879c51549763752d2b91d991ea2e32f44b6bb14db",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const semanticSha = (value) => sha(JSON.stringify(canonical(value)));
const relation = (artifactSha, schemaSha) => ({ adversarial_cases_sha256: FIXED.adversarialCases, arbitration_sha256: FIXED.arbitration, artifact: ARTIFACT, artifact_sha256: artifactSha, candidate_selection_sha256: FIXED.candidateSelection, case_ids: [CASE_ID], credit_allowed: false, inventory_classification: "TERMINAL", inventory_disposition: "GAP", manifest_sha256: FIXED.manifest, oracle_metric_delta: 0, product_credit_delta: 0, product_verdict: "NOT_ISSUED", results_sha256: FIXED.results, schema: SCHEMA, schema_sha256: schemaSha, source_equivalence: false, validator_sha256: FIXED.validator });

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT), artifact = JSON.parse(raw), schemaRaw = readRaw(root, SCHEMA), schema = JSON.parse(schemaRaw), source = read(root, SOURCE), ledger = read(root, LEDGER);
  if (raw !== `${JSON.stringify(canonical(artifact))}\n`) errors.push("artifact canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("schema canonical bytes drift");
  errors.push(...validateConstSchema(artifact, schema).map((item) => `schema: ${item}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false || !Object.hasOwn(schema, "const")) errors.push("closed schema drift");
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-err-004-current-surface-reconciliation-v1") errors.push("status/version drift");
  if (!same(artifact.accepted_case, { behavior_id: "EF-ERR-004", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", scenario_oracle_inheritance: false })) errors.push("case authority drift");
  if (!same(artifact.authority, { automation_mapping_created: false, exact_case_mapping_created: false, parent_oracle_inheritance_allowed: false, parent_product_oracle_status: "UNKNOWN", product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, runtime_executed: false, source_equivalence: false })) errors.push("product authority or mapping drift");
  if (semanticSha(artifact.candidate_selection) !== FIXED.candidateSelection || artifact.candidate_selection?.default_candidate !== null || artifact.candidate_selection?.selection_forbidden_without_evidence !== true || !same(artifact.candidate_selection?.candidates?.map((item) => item.id), CANDIDATE_IDS) || artifact.candidate_selection?.candidates?.some((item) => item.credit_allowed !== false || item.exact_case_mapping !== false)) errors.push("mutually exclusive candidate surface drift");
  if (semanticSha(artifact.package_prohibitions) !== FIXED.prohibitions || !same(artifact.durable_guards, { mutually_exclusive_candidates: true, no_default_candidate: true, source_mapping: "FORBIDDEN" })) errors.push("mapping/inference prohibition drift");
  if (semanticSha(artifact.repository_binding) !== FIXED.repositoryBinding || semanticSha(artifact.source_intelligence) !== FIXED.sourceIntelligence) errors.push("source evidence binding drift");
  if (!same(artifact.evidence, { adversarial_cases_sha256: FIXED.adversarialCases, adversarial_result: "PASS_20_OF_20", arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-20/ef-err-004-current-surface-arbitration", package_schema_sha256: FIXED.packageSchema, receipt_set_sha256: FIXED.receipts, results_sha256: FIXED.results, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  const metrics = { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } };
  if (!same(artifact.inventory, { classification: "TERMINAL", disposition: "GAP", preserved: true }) || !same(artifact.metrics, metrics)) errors.push("metric or inventory drift");
  const artifactSha = sha(raw), schemaSha = sha(schemaRaw), expectedRelation = relation(artifactSha, schemaSha), sourceRow = source.rows?.["EF-ERR-004"]?.accepted_record, ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-ERR-004");
  if (sourceRow?.provenance?.oracle?.status !== "UNKNOWN" || Object.hasOwn(sourceRow || {}, "product_oracle_status") || Object.hasOwn(sourceRow || {}, "credit_allowed") || Object.hasOwn(sourceRow || {}, "product_verdict_allowed") || ledgerRow?.scenario?.oracle?.status !== "UNKNOWN") errors.push("parent oracle preservation drift");
  const nested = sourceRow?.nested_cases;
  if (!Array.isArray(nested) || nested.length !== 1 || !same(nested[0] && { behavior_id: nested[0].behavior_id, case_id: nested[0].case_id, credit_allowed: nested[0].credit_allowed, product_oracle_status: nested[0].product_oracle_status, product_verdict_allowed: nested[0].product_verdict_allowed, provenance: nested[0].provenance, scenario_id: nested[0].scenario_id, scenario_oracle_inheritance: nested[0].scenario_oracle_inheritance }, { behavior_id: "EF-ERR-004", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: { oracle: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", requirement: "INFERRED", source: "CONFIRMED" }, scenario_id: "B7-SCN-EF-ERR-004", scenario_oracle_inheritance: false })) errors.push("nested case status drift");
  if (!same(nested?.[0]?.current_surface_oracle_reconciliation, expectedRelation) || !same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_err_004_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_err_004_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) { const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT); if (errors.length) { for (const error of errors) console.error(`EF-ERR-004 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; } else console.log("EF-ERR-004 CURRENT SURFACE RECONCILIATION: PASS"); }
module.exports = { validateFile };
