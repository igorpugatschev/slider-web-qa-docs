#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-err-002-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-err-002-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_ID = "B7-CASE-EF-ERR-002-01-TESTABILITY";
const CANDIDATE_IDS = ["CAND-EDITOR-ERROR-REPORT-FALLBACK", "CAND-EDITOR-EXPORT-FAILURE", "CAND-FLASK-DECORATED-EXCEPTION", "CAND-EDITOR-ABSENT-PRESENTATION"];
const FIXED = Object.freeze({
  arbitration: "161c3cceaf333527ec285a53d1c143bbfe061e6f70336bd5d6a46aac63ea77e8",
  schema: "0507de9a8ab669254e4156db5b59feed7d550c4b3988a3de22d39ea0ef79bd97",
  validator: "7112289d9b7688b1ef85ddceb1f2d2465fd561063ba3a24be5a3a82168483b04",
  receipts: "f44ade2d53d4a28f14e062adf3060d255e1bb121f1d25ffb4a82afbf9f810a44",
  manifest: "342d97b0ab0d43490613553fd349155d5b2a03c0f86cd9e1a3492940cf24ed51",
  results: "a654d7b84a8dc663c741afa2a01246d8eaf05021a3860182e51f0528033ab064",
  adversarialCases: "bf07b4371b6b399409362e53fd9e1c880a4b3a9b0a7f3d7806d35e1984322f2a",
  candidateSelection: "3964b59030a5e0db820a26faccffe8407ba0581d0fcd81b7ac1b8a79ce2722cb",
  packageProhibitions: "00dd03d8f1daae9eca17fb233c3d25968fc2f7503511d87cc757270dd71faf27",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const semanticSha = (value) => sha(JSON.stringify(canonical(value)));
const relation = (artifactSha, schemaSha) => ({ artifact: ARTIFACT, artifact_sha256: artifactSha, arbitration_sha256: FIXED.arbitration, candidate_selection_sha256: FIXED.candidateSelection, case_ids: [CASE_ID], credit_allowed: false, inventory_classification: "TERMINAL", inventory_disposition: "GAP", manifest_sha256: FIXED.manifest, oracle_metric_delta: 0, product_credit_delta: 0, product_verdict: "NOT_ISSUED", receipt_set_sha256: FIXED.receipts, results_sha256: FIXED.results, schema: SCHEMA, schema_sha256: schemaSha, source_equivalence: false, validator_sha256: FIXED.validator });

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
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-err-002-current-surface-reconciliation-v1") errors.push("status/version drift");
  if (!same(artifact.accepted_case, { behavior_id: "EF-ERR-002", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", scenario_oracle_inheritance: false })) errors.push("case authority drift");
  if (!same(artifact.authority, { automation_mapping_created: false, parent_oracle_inheritance_allowed: false, parent_product_oracle_status: "UNKNOWN", product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, runtime_executed: false, source_equivalence: false })) errors.push("product authority drift");
  if (semanticSha(artifact.candidate_selection) !== FIXED.candidateSelection || artifact.candidate_selection?.default_candidate !== null || artifact.candidate_selection?.selection_policy !== "MUTUALLY_EXCLUSIVE_NO_DEFAULT" || artifact.candidate_selection?.selection_forbidden_without_evidence !== true || !same(artifact.candidate_selection?.candidates?.map((item) => item.id), CANDIDATE_IDS) || artifact.candidate_selection?.candidates?.some((item) => item.classification !== "CURRENT_SURFACE_CANDIDATE" || item.credit_allowed !== false || item.exact_case_mapping !== false)) errors.push("mutually exclusive candidate surface drift");
  if (semanticSha(artifact.package_prohibitions) !== FIXED.packageProhibitions || !same(artifact.durable_guards, { frontend_backend_inference: "FORBIDDEN", no_default_candidate: true })) errors.push("mapping/inference prohibition drift");
  if (!same(artifact.evidence, { adversarial_cases_sha256: FIXED.adversarialCases, adversarial_result: "PASS_17_OF_17", arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-20/ef-err-002-current-surface-arbitration", package_schema_sha256: FIXED.schema, receipt_set_sha256: FIXED.receipts, results_sha256: FIXED.results, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  const metrics = { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } };
  if (!same(artifact.inventory, { classification: "TERMINAL", disposition: "GAP", preserved: true }) || !same(artifact.metrics, metrics)) errors.push("metric or inventory drift");
  const artifactSha = sha(raw); const schemaSha = sha(schemaRaw); const expectedRelation = relation(artifactSha, schemaSha);
  const sourceRow = source.rows?.["EF-ERR-002"]?.accepted_record;
  const ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-ERR-002");
  if (sourceRow?.provenance?.oracle?.status !== "UNKNOWN" || Object.hasOwn(sourceRow || {}, "product_oracle_status") || Object.hasOwn(sourceRow || {}, "credit_allowed") || Object.hasOwn(sourceRow || {}, "product_verdict_allowed") || ledgerRow?.scenario?.oracle?.status !== "UNKNOWN") errors.push("parent oracle preservation drift");
  const nested = sourceRow?.nested_cases;
  if (!Array.isArray(nested) || nested.length !== 1 || !same(nested[0] && { behavior_id: nested[0].behavior_id, case_id: nested[0].case_id, credit_allowed: nested[0].credit_allowed, product_oracle_status: nested[0].product_oracle_status, product_verdict_allowed: nested[0].product_verdict_allowed, provenance: nested[0].provenance, scenario_id: nested[0].scenario_id, scenario_oracle_inheritance: nested[0].scenario_oracle_inheritance }, { behavior_id: "EF-ERR-002", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: { oracle: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", requirement: "INFERRED", source: "CONFIRMED" }, scenario_id: "B7-SCN-EF-ERR-002", scenario_oracle_inheritance: false })) errors.push("nested case status drift");
  if (!same(nested?.[0]?.current_surface_oracle_reconciliation, expectedRelation) || !same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_err_002_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_err_002_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) { for (const error of errors) console.error(`EF-ERR-002 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; }
  else console.log("EF-ERR-002 CURRENT SURFACE RECONCILIATION: PASS");
}

module.exports = { validateFile };
