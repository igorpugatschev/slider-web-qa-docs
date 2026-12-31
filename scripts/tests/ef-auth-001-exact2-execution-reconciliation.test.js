const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { validateFile } = require("../ef-auth-001-exact2-execution-reconciliation.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = [
  "baseline-renewal-ledger.json",
  "baseline-renewal-source-index.json",
  "ef-auth-001-exact2-execution-reconciliation.json",
  "ef-auth-001-exact2-execution-reconciliation.schema.json",
  "ef-auth-001-oracle-acceptance.json",
  "automation12-membership-oracle-reconciliation.json",
  "runtime29-membership-reconciliation.json",
];

function fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const knowledge = path.join(root, "docs", "knowledge");
  fs.mkdirSync(knowledge, { recursive: true });
  for (const file of FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", file), path.join(knowledge, file));
  return root;
}

function mutate(root, file, callback) {
  const target = path.join(root, "docs", "knowledge", file);
  const value = JSON.parse(fs.readFileSync(target, "utf8"));
  callback(value);
  fs.writeFileSync(target, `${JSON.stringify(value)}\n`);
}

test("принимает exact2 observational execution successor", () => assert.deepEqual(validateFile(), []));

for (const [name, file, callback, expected] of [
  ["case membership", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.membership.case_ids[0] = "INVENTED"; }, /membership|schema/],
  ["node swap", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.execution.cases[0].node_id = d.execution.cases[1].node_id; }, /case result|schema/],
  ["result", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.execution.cases[0].result = "FAIL"; }, /case result|schema/],
  ["retry", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.execution.retry_count = 1; }, /execution\/no-retry|schema/],
  ["runtime delta", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.metrics.delta.runtime_terminal_coverage = 1; }, /metric delta|schema/],
  ["automation double count", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.metrics.delta.automation_eligible_coverage = 2; }, /metric delta|schema/],
  ["Product credit", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.authority.product.credit = 1; }, /Product|schema/],
  ["parent inheritance", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.authority.parent_oracle_inheritance_allowed = true; }, /inheritance|schema/],
  ["client close as revoke", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.authority.client_close_is_jwt_revoke = true; }, /cleanup boundary|schema/],
  ["evidence ceiling", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.execution.evidence.raw_log_available = true; }, /evidence ceiling|schema/],
  ["nonexistent oracle pointer", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.accepted_cases[0].oracle_artifact_pointer = "/authority_rows/99"; }, /accepted tuple|oracle pointer|schema/],
  ["swapped oracle pointer", "ef-auth-001-exact2-execution-reconciliation.json", (d) => { d.accepted_cases[0].oracle_artifact_pointer = "/authority_rows/1"; }, /accepted tuple|oracle pointer|schema/],
  ["historical runtime29", "runtime29-membership-reconciliation.json", (d) => { d.metrics.after.runtime_terminal_coverage.numerator = 2; }, /historical/],
  ["ledger runtime", "baseline-renewal-ledger.json", (d) => { d.metrics.runtime_terminal_coverage.numerator = 1; }, /ledger metric/],
  ["ledger oracle", "baseline-renewal-ledger.json", (d) => { d.metrics.oracle_provenance.numerator = 104; }, /unchanged metric/],
  ["source parent oracle", "baseline-renewal-source-index.json", (d) => { d.rows["EF-AUTH-001"].accepted_record.product_oracle_status = "PROVEN_EXPECTED"; }, /parent oracle/],
  ["source backlink", "baseline-renewal-source-index.json", (d) => { d.rows["EF-AUTH-001"].accepted_record.exact2_execution_reconciliation.runtime_metric_delta = 1; }, /backlink/],
]) test(`отклоняет ${name}`, () => {
  const root = fixture(`ef-auth-exact2-${name.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}-`);
  mutate(root, file, callback);
  assert.match(validateFile(root).join("\n"), expected);
});

test("отклоняет синхронный drift historical/current runtime narrative", () => {
  const root = fixture("ef-auth-exact2-runtime-narrative-");
  for (const file of ["baseline-renewal-ledger.json", "baseline-renewal-source-index.json"]) {
    mutate(root, file, (document) => {
      const row = file === "baseline-renewal-ledger.json"
        ? document.behaviors.find((item) => item.behavior_id === "EF-AUTH-001")
        : document.rows["EF-AUTH-001"].accepted_record;
      row.runtime_execution_history.historical_snapshot.numerator = 2;
      row.runtime_execution_history.historical_snapshot.runtime_credit = 2;
    });
  }
  assert.match(validateFile(root).join("\n"), /historical\/current runtime narrative/);
});

for (const [name, field, stale] of [
  ["stale runtime identity next_action", "next_action", "independent review then runtime identity binding"],
  ["stale runtime/Product residual_risk", "residual_risk", "cleanup endpoint remains absent; runtime and Product verdict are not issued"],
]) test(`отклоняет ${name}`, () => {
  const root = fixture(`ef-auth-exact2-${name.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}-`);
  mutate(root, "baseline-renewal-ledger.json", (document) => {
    document.behaviors.find((item) => item.behavior_id === "EF-AUTH-001").linkage[field] = stale;
  });
  mutate(root, "baseline-renewal-source-index.json", (document) => {
    document.rows["EF-AUTH-001"].accepted_record.linkage[field] = stale;
  });
  assert.match(validateFile(root).join("\n"), /current linkage narrative/);
});

test("отклоняет неканонические bytes", () => {
  const root = fixture("ef-auth-exact2-noncanonical-");
  const target = path.join(root, "docs", "knowledge", "ef-auth-001-exact2-execution-reconciliation.json");
  fs.writeFileSync(target, ` ${fs.readFileSync(target, "utf8")}`);
  assert.match(validateFile(root).join("\n"), /canonical bytes/);
});
