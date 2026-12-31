#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { canonical, validateConstSchema } = require("./baseline-renewal-ledger.js");

const ROOT = path.resolve(__dirname, "..");
const ARTIFACT = "docs/knowledge/ef-auth-002-exact3-execution-reconciliation.json";
const SCHEMA = "docs/knowledge/ef-auth-002-exact3-execution-reconciliation.schema.json";
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const SOURCE = "docs/knowledge/baseline-renewal-source-index.json";
const AUTOMATION12 = "docs/knowledge/automation12-membership-oracle-reconciliation.json";
const RUNTIME29 = "docs/knowledge/runtime29-membership-reconciliation.json";
const PRIOR_EXACT2 = "docs/knowledge/ef-auth-001-exact2-execution-reconciliation.json";
const EVIDENCE_ROOT = "docs/knowledge/ef-auth-002-exact3-runtime-evidence";
const EXPECTED_CASES = [
  {
    case_id: "B1-CASE-EF-AUTH-002-01",
    blob_oid: "d5663fcb7253233adfee45e46949dc40d0e9e359",
    node_id: "tests/test_auth_ef_auth_002_case01.py::test_valid_token_is_verified_and_reads_same_identity",
  },
  {
    case_id: "B1-CASE-EF-AUTH-002-02",
    blob_oid: "5def89bab09e57049bc144e1ca653e208bc6f6d2",
    node_id: "tests/test_auth_ef_auth_002_case02.py::test_invalid_token_is_denied_without_identity_or_protected_payload",
  },
  {
    case_id: "B1-CASE-EF-AUTH-002-03",
    blob_oid: "6de50ed21597ef7b4ba888d5106d691517759ae7",
    node_id: "tests/test_auth_ef_auth_002_case03.py::test_refresh_rotates_access_and_preserves_identity",
  },
];
const FIXED = Object.freeze({
  automation12: "7398dfde5e65231dde8559bbca823f4b775b5fac781884a9ba741df20f6ae9f7",
  authority_manifest: "840445191b8ce2f79978272935f09d425f286e5eac45c9d74836558c245040b6",
  authority_package: "9f8188dbf585dc76f10b7a42763dbc5aa38d3fe8e433c93964037d1e3dc22f09",
  prior_exact2: "933390401a24e3ab3aa05f69787aefe6b6e2419a6c158b098849693fa80d390e",
  receipt: "cd3dae9d8befa22424a3ae08744c46dfe8a477453db3239eaef772982fa8b776",
  runtime29: "d4d08c88ffcb3c893700a547bdfae525a863637dce61d83ca75b48e4b7b186e2",
  manifest: "e77a48b0d6b7bbddaf80a1e57d01ef0b7fa4b5710e4ad1ee81c2a653dd730c5b",
});
const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const readRaw = (root, file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (root, file) => JSON.parse(readRaw(root, file));
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));

function validateFile(root = ROOT) {
  const errors = [];
  const raw = readRaw(root, ARTIFACT);
  const document = JSON.parse(raw);
  const schemaRaw = readRaw(root, SCHEMA);
  const schema = JSON.parse(schemaRaw);
  const ledger = read(root, LEDGER);
  const source = read(root, SOURCE);
  const automationRaw = readRaw(root, AUTOMATION12);
  const runtimeRaw = readRaw(root, RUNTIME29);
  const priorExact2Raw = readRaw(root, PRIOR_EXACT2);

  if (raw !== `${JSON.stringify(canonical(document))}\n`) errors.push("exact3 canonical bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("exact3 schema canonical bytes drift");
  errors.push(...validateConstSchema(document, schema).map((error) => `exact3 schema: ${error}`));
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false) errors.push("exact3 closed schema drift");
  if (document.status !== "ACCEPTED_QA_OBSERVATIONAL_RUNTIME_TERMINAL_NOT_PRODUCT_VERDICT") errors.push("exact3 status drift");
  if (!same(document.membership?.case_ids, EXPECTED_CASES.map((item) => item.case_id)) || document.membership?.behavior_id !== "EF-AUTH-002" || !same(document.membership?.automation_behavior_ids, ["EF-AUTH-002"])) errors.push("exact3 membership drift");
  if (!same(document.membership?.node_ids, EXPECTED_CASES.map((item) => item.node_id))) errors.push("exact3 node membership drift");

  for (const [index, expected] of EXPECTED_CASES.entries()) {
    const row = document.execution?.cases?.[index];
    const accepted = document.accepted_cases?.[index];
    if (!row || row.case_id !== expected.case_id || row.node_id !== expected.node_id || row.blob_oid !== expected.blob_oid || row.result !== "PASS" || row.runtime_credit !== 1 || row.accepted_tuple_pointer !== `/accepted_cases/${index}/expected_evidence`) errors.push(`exact3 case result drift ${expected.case_id}`);
    if (!accepted || accepted.case_id !== expected.case_id || accepted.product_oracle_status !== "UNKNOWN" || accepted.oracle_artifact_pointer !== `/rows/4/accepted_record/nested_cases/${index}`) errors.push(`exact3 case authority drift ${expected.case_id}`);
  }

  const evidence = document.execution?.evidence;
  const evidenceRoot = path.join(root, EVIDENCE_ROOT);
  const receiptPath = path.join(evidenceRoot, "receipt.json");
  const manifestPath = path.join(evidenceRoot, "manifest.json");
  if (!fs.existsSync(receiptPath) || !fs.existsSync(manifestPath) || sha(fs.readFileSync(receiptPath)) !== FIXED.receipt || sha(fs.readFileSync(manifestPath)) !== FIXED.manifest || evidence?.receipt_sha256 !== FIXED.receipt || evidence?.manifest_sha256 !== FIXED.manifest || evidence?.receipt_path !== `${EVIDENCE_ROOT}/receipt.json` || evidence?.raw_log_available !== false || evidence?.timestamps_available !== false || evidence?.working_directory_available !== false) errors.push("exact3 evidence hash/ceiling drift");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.package_id !== "EF-AUTH-002-EXACT3-RUNTIME-EVIDENCE-20260818-R1" || manifest.files?.length !== 5 || manifest.files.some((item) => {
      const target = path.join(evidenceRoot, item.path || "");
      return !fs.existsSync(target) || fs.statSync(target).size !== item.bytes || sha(fs.readFileSync(target)) !== item.sha256;
    })) errors.push("exact3 evidence manifest closure drift");
  }
  const receipt = fs.existsSync(receiptPath) ? JSON.parse(fs.readFileSync(receiptPath, "utf8")) : {};
  if (receipt.run?.attempt !== 1 || receipt.run?.retry_count !== 0 || receipt.run?.recovery_count !== 0 || receipt.run?.collected !== 3 || receipt.run?.executed !== 3 || receipt.run?.exit_code !== 0 || receipt.evidence?.junit?.testcases !== 3 || receipt.evidence?.junit?.failures !== 0 || receipt.evidence?.junit?.errors !== 0 || receipt.claim_ceiling?.accepted_case_mapping_credit !== 0 || receipt.claim_ceiling?.automation_credit !== 0 || receipt.claim_ceiling?.runtime_credit !== 0 || receipt.claim_ceiling?.product_verdict !== "NOT_ISSUED" || receipt.claim_ceiling?.server_revoke_claimed !== false || receipt.claim_ceiling?.zero_session_claimed !== false || receipt.claim_ceiling?.client_close_only !== true) errors.push("exact3 receipt boundary drift");

  if (sha(automationRaw) !== FIXED.automation12 || sha(runtimeRaw) !== FIXED.runtime29 || sha(priorExact2Raw) !== FIXED.prior_exact2) errors.push("exact3 historical input drift");
  if (!same(document.framework, { accepted_case_mapping_blob_oid: "e7d0b27879b57c19f28a81427c01452c4e89297a", clean_delivered_commit: "88ceaee648d3a6bcece89477249e240d9c89183e", content_commit: "88ceaee648d3a6bcece89477249e240d9c89183e", impact_mapping_blob_oid: "cd238013bd272391c97fb489c73fdd368aab9d78", mapping_commit: "bb71a53575d6b6a0935798d3f0513b8183e6d9a6", test_layers_blob_oid: "3130269dc069fc5e44c3927b3e8b2507eaa1ed8d" })) errors.push("exact3 current framework binding drift");

  const expectedMetrics = {
    after: { accepted_test_design: { denominator: 171, numerator: 171 }, automation_eligible_coverage: { denominator: 12, numerator: 3 }, docs_ownership_sync: { denominator: 161, numerator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" }, inventory_classification: { denominator: 171, numerator: 171 }, oracle_provenance: { denominator: 171, numerator: 103 }, powerpoint_product_parity: { denominator: 52, numerator: 0 }, powerpoint_qa_mapping: { denominator: 52, numerator: 52 }, runtime_terminal_coverage: { denominator: 29, numerator: 5 } },
    before: { accepted_test_design: { denominator: 171, numerator: 171 }, automation_eligible_coverage: { denominator: 12, numerator: 2 }, docs_ownership_sync: { denominator: 161, numerator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" }, inventory_classification: { denominator: 171, numerator: 171 }, oracle_provenance: { denominator: 171, numerator: 103 }, powerpoint_product_parity: { denominator: 52, numerator: 0 }, powerpoint_qa_mapping: { denominator: 52, numerator: 52 }, runtime_terminal_coverage: { denominator: 29, numerator: 2 } },
    delta: { accepted_case_mapping: 0, automation_eligible_coverage: 1, product_credit: 0, runtime_terminal_coverage: 3 },
  };
  if (!same(document.metrics, expectedMetrics)) errors.push("exact3 metric delta drift");
  if (!same(document.authority?.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" }) || document.authority?.product_verdict_issued !== false || document.authority?.parent_oracle_inheritance_allowed !== false || document.authority?.source_equivalence !== false || document.authority?.client_close_is_jwt_revoke !== false || document.authority?.no_retry !== true) errors.push("exact3 Product/oracle/cleanup boundary drift");

  if (ledger.metrics?.automation_eligible_coverage?.numerator !== 3 || ledger.metrics?.runtime_terminal_coverage?.numerator !== 5 || ledger.metrics?.oracle_provenance?.numerator !== 103 || ledger.metrics?.inventory_classification?.numerator !== 171 || ledger.metrics?.powerpoint_qa_mapping?.numerator !== 52 || ledger.metrics?.powerpoint_product_parity?.numerator !== 0 || ledger.metrics?.docs_ownership_sync?.numerator !== 161 || !same(ledger.product, { credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("exact3 ledger metric/Product drift");
  const sourceRow = source.rows?.["EF-AUTH-002"]?.accepted_record;
  const ledgerRow = ledger.behaviors?.find((item) => item.behavior_id === "EF-AUTH-002");
  const relation = { artifact: ARTIFACT, artifact_sha256: sha(raw), authority_manifest_sha256: FIXED.authority_manifest, authority_package_sha256: FIXED.authority_package, automation_behavior_ids: ["EF-AUTH-002"], automation_metric_delta: 1, case_ids: EXPECTED_CASES.map((item) => item.case_id), mapping_commit: "bb71a53575d6b6a0935798d3f0513b8183e6d9a6", node_ids: EXPECTED_CASES.map((item) => item.node_id), product_credit_delta: 0, runtime_metric_delta: 3, schema: SCHEMA, schema_sha256: sha(schemaRaw), source_equivalence: false };
  if (!same(ledger.provenance?.ef_auth_002_exact3_execution_reconciliation, relation) || !same(source.provenance?.ef_auth_002_exact3_execution_reconciliation, relation) || !same(ledgerRow?.exact3_execution_reconciliation, relation) || !same(sourceRow?.exact3_execution_reconciliation, relation)) errors.push("exact3 synchronized backlink drift");
  const history = { current_successor: { artifact: ARTIFACT, case_ids: EXPECTED_CASES.map((item) => item.case_id), denominator: 29, numerator: 5, result: "PASS_EXACT3_OBSERVATIONAL", runtime_credit: 3 }, historical_snapshot: { artifact: RUNTIME29, denominator: 29, numerator: 0, runtime_credit: 0, sha256: FIXED.runtime29 }, interpretation: { cleanup_limitation_preserved: true, historical_snapshot_rewritten: false, parent_oracle_inheritance_allowed: false, product_credit: 0, product_verdict: "NOT_ISSUED" } };
  if (!same(ledgerRow?.runtime_execution_history, history) || !same(sourceRow?.runtime_execution_history, history) || !same(ledgerRow?.runtime_execution_history, sourceRow?.runtime_execution_history)) errors.push("exact3 historical/current runtime narrative drift");
  if (sourceRow?.product_oracle_status !== "UNKNOWN" || sourceRow?.credit_allowed !== false || sourceRow?.product_verdict_allowed !== false || sourceRow?.nested_cases?.some((item) => item.product_oracle_status !== "UNKNOWN" || item.credit_allowed !== false || item.product_verdict_allowed !== false)) errors.push("exact3 parent/case oracle drift");
  if (sourceRow?.automation?.eligibility !== "PERMANENT_NODE_CREDITED" || sourceRow?.automation?.unlock_condition !== "satisfied by exact3 observational successor reconciliation; Product verdict remains NOT_ISSUED") errors.push("exact3 automation binding drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (errors.length) {
    for (const error of errors) console.error(`EF-AUTH-002 EXACT3 ERROR: ${error}`);
    process.exitCode = 1;
  } else console.log("EF-AUTH-002 EXACT3 EXECUTION RECONCILIATION: PASS");
}

module.exports = { validateFile };
