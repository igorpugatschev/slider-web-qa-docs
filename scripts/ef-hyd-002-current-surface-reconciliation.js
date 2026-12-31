#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-hyd-002-current-surface-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-hyd-002-current-surface-reconciliation.schema.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const CASE_ID = "B7-CASE-EF-HYD-002-01-TESTABILITY";
const CANDIDATE_IDS = ["CAND-FLASK-REST-GET-SERIALIZATION","CAND-EDITOR-BACKEND-HYDRATION","CAND-EDITOR-IDB-HYDRATION","CAND-EDITOR-RECONNECT-PRESERVE-MEMORY","CAND-EDITOR-VERSION-RECOVERY-HYDRATION"];
const FIXED = Object.freeze({
  arbitration: "43b79d48baff7b9de2d99161f4379353573f8132f5a338919c2e05b38844ae35",
  packageSchema: "d204b9d60d86f82d9451be1cd909f3b67d44b62038677879ed6965318876ad33",
  validator: "13908d09fae94e10ba973b7fe21b847d006306eca0b631aa4077cbe170d56f40",
  results: "84c54d635b5a4ec7a16558207289cf9086a2777af0f141b125982b19e8f8a78d",
  manifest: "4ffe6cff78a6ef67d32977c730bc6d9c5bef07a2d2635c6082f1e96a57fd6e80",
  adversarialCases: "ce9922b24616c518e70f748e07eb352746b401d9bee70167da062e73a96b6a65",
  relocation: "1c7e22b9edf99597654945521c1aeb5ba49bee3bc73fb9c9f4bd8a2f76dcbbdb",
  receipts: "29270083016fc2c7d314db534e737c48dfce92cb1ae60ae305781b82d2b3ad64",
  candidateSelection: "42066ed1ec651386516acbb826c457f8bd7f0f195421d806b87c40c5f93c50e9",
  contextGate: "08b53436e308e46d3ebb88db034dc8eaddfa37aa89653edd25def59a918dabd9",
  nonEquivalence: "62f01474c770bc0ed577482f3d9bae2e4994084a61e4bf7179791bb77418b7c0",
  prohibitions: "b4ca25c56576ce9ab7d3d22cf4290f14f68ff8ceea8f757bf8d960cd48a0c3ac",
  sourceIntelligence: "60ed71ca1a89e0714a5dcefb9bb1293778505f11c2f3bc94a2e61c9fcd3050c9",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const semanticSha = (value) => sha(JSON.stringify(canonical(value)));
const relation = (artifactSha, schemaSha) => ({ adversarial_cases_sha256: FIXED.adversarialCases, arbitration_sha256: FIXED.arbitration, artifact: ARTIFACT, artifact_sha256: artifactSha, candidate_selection_sha256: FIXED.candidateSelection, case_ids: [CASE_ID], credit_allowed: false, inventory_classification: "TERMINAL", inventory_disposition: "GAP", manifest_sha256: FIXED.manifest, non_equivalence_sha256: FIXED.nonEquivalence, oracle_metric_delta: 0, product_credit_delta: 0, product_verdict: "NOT_ISSUED", results_sha256: FIXED.results, schema: SCHEMA, schema_sha256: schemaSha, source_equivalence: false, validator_sha256: FIXED.validator });

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT), artifact = JSON.parse(raw), schemaRaw = readRaw(root, SCHEMA), schema = JSON.parse(schemaRaw), source = read(root, SOURCE), ledger = read(root, LEDGER);
  if (raw !== `${JSON.stringify(canonical(artifact))}\n`) errors.push("artifact canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("schema canonical bytes drift");
  errors.push(...validateConstSchema(artifact, schema).map((item) => `schema: ${item}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false || !Object.hasOwn(schema, "const")) errors.push("closed schema drift");
  if (artifact.status !== "ACCEPTED_QA_ORACLE_REQUIRED_NOT_PRODUCT_VERDICT" || artifact.schema_version !== "ef-hyd-002-current-surface-reconciliation-v1") errors.push("status/version drift");
  if (!same(artifact.accepted_case, { behavior_id: "EF-HYD-002", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", scenario_oracle_inheritance: false })) errors.push("case authority drift");
  if (!same(artifact.authority, { automation_mapping_created: false, exact_case_mapping_created: false, parent_oracle_inheritance_allowed: false, parent_product_oracle_status: "UNKNOWN", product: { credit: 0, pass: false, verdict: "NOT_ISSUED" }, product_verdict_issued: false, runtime_executed: false, source_equivalence: false })) errors.push("product authority or mapping drift");
  if (semanticSha(artifact.candidate_selection) !== FIXED.candidateSelection || artifact.candidate_selection?.default_candidate !== null || artifact.candidate_selection?.selection_policy !== "MUTUALLY_EXCLUSIVE_NO_DEFAULT" || artifact.candidate_selection?.selection_forbidden_without_evidence !== true || !same(artifact.candidate_selection?.candidates?.map((item) => item.id), CANDIDATE_IDS) || artifact.candidate_selection?.candidates?.some((item) => item.credit_allowed !== false || item.exact_case_mapping !== false)) errors.push("mutually exclusive candidate surface drift");
  if (semanticSha(artifact.context_gate_v1) !== FIXED.contextGate || semanticSha(artifact.non_equivalence) !== FIXED.nonEquivalence || semanticSha(artifact.package_prohibitions) !== FIXED.prohibitions || semanticSha(artifact.source_intelligence) !== FIXED.sourceIntelligence) errors.push("package semantic binding drift");
  if (!same(artifact.durable_guards, { adjacent_case_inheritance: "FORBIDDEN", mutually_exclusive_candidates: true, no_default_candidate: true, source_mapping: "FORBIDDEN" })) errors.push("mapping/inference prohibition drift");
  if (!same(artifact.evidence, { adversarial_cases_sha256: FIXED.adversarialCases, adversarial_result: "PASS_25_OF_25", arbitration_sha256: FIXED.arbitration, manifest_sha256: FIXED.manifest, package_path: "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-20/ef-hyd-002-current-surface-arbitration", package_schema_sha256: FIXED.packageSchema, receipt_set_sha256: FIXED.receipts, relocation_sha256: FIXED.relocation, results_sha256: FIXED.results, validator_sha256: FIXED.validator })) errors.push("ignored package binding drift");
  const metrics = { after: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, before: { automation: { denominator: 12, numerator: 3 }, oracle_provenance: { denominator: 171, numerator: 103 }, runtime: { denominator: 29, numerator: 5 } }, delta: { automation: 0, oracle_provenance: 0, product_credit: 0, runtime: 0 } };
  if (!same(artifact.inventory, { classification: "TERMINAL", disposition: "GAP", preserved: true }) || !same(artifact.metrics, metrics)) errors.push("metric or inventory drift");
  const expectedRelation = relation(sha(raw), sha(schemaRaw)), sourceRow = source.rows?.["EF-HYD-002"]?.accepted_record, ledgerRow = ledger.behaviors?.find((row) => row.behavior_id === "EF-HYD-002");
  if (sourceRow?.provenance?.oracle?.status !== "UNKNOWN" || Object.hasOwn(sourceRow || {}, "product_oracle_status") || Object.hasOwn(sourceRow || {}, "credit_allowed") || Object.hasOwn(sourceRow || {}, "product_verdict_allowed") || ledgerRow?.scenario?.oracle?.status !== "UNKNOWN") errors.push("parent oracle preservation drift");
  const nested = sourceRow?.nested_cases;
  if (!Array.isArray(nested) || nested.length !== 1 || !same(nested[0] && { behavior_id: nested[0].behavior_id, case_id: nested[0].case_id, credit_allowed: nested[0].credit_allowed, product_oracle_status: nested[0].product_oracle_status, product_verdict_allowed: nested[0].product_verdict_allowed, provenance: nested[0].provenance, scenario_id: nested[0].scenario_id, scenario_oracle_inheritance: nested[0].scenario_oracle_inheritance }, { behavior_id: "EF-HYD-002", case_id: CASE_ID, credit_allowed: false, product_oracle_status: "ORACLE_REQUIRED", product_verdict_allowed: false, provenance: { oracle: "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION", requirement: "INFERRED", source: "CONFIRMED" }, scenario_id: "B7-SCN-EF-HYD-002", scenario_oracle_inheritance: false })) errors.push("nested case status drift");
  if (!same(nested?.[0]?.current_surface_oracle_reconciliation, expectedRelation) || !same(sourceRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(source.provenance?.ef_hyd_002_current_surface_reconciliation, expectedRelation) || !same(ledgerRow?.current_surface_oracle_reconciliation, expectedRelation) || !same(ledger.provenance?.ef_hyd_002_current_surface_reconciliation, expectedRelation)) errors.push("relational backlink drift");
  if (ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("ledger metric/Product drift");
  return errors;
}

if (require.main === module) { const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT); if (errors.length) { for (const error of errors) console.error(`EF-HYD-002 CURRENT SURFACE ERROR: ${error}`); process.exitCode = 1; } else console.log("EF-HYD-002 CURRENT SURFACE RECONCILIATION: PASS"); }
module.exports = { validateFile };
