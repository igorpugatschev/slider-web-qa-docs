const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { validateFile } = require("../ef-auth-002-exact3-execution-reconciliation.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = [
  "baseline-renewal-ledger.json",
  "baseline-renewal-source-index.json",
  "ef-auth-002-exact3-execution-reconciliation.json",
  "ef-auth-002-exact3-execution-reconciliation.schema.json",
  "automation12-membership-oracle-reconciliation.json",
  "runtime29-membership-reconciliation.json",
  "ef-auth-001-exact2-execution-reconciliation.json",
];
const EVIDENCE_FILES = ["adversarial-results.json", "adversarial.js", "manifest.json", "receipt.json", "receipt.schema.json", "validate.js"];

function fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const knowledge = path.join(root, "docs", "knowledge");
  fs.mkdirSync(knowledge, { recursive: true });
  for (const file of FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", file), path.join(knowledge, file));
  const evidence = path.join(knowledge, "ef-auth-002-exact3-runtime-evidence");
  fs.mkdirSync(evidence);
  for (const file of EVIDENCE_FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", "ef-auth-002-exact3-runtime-evidence", file), path.join(evidence, file));
  return root;
}

function mutate(root, file, callback) {
  const target = path.join(root, "docs", "knowledge", file);
  const value = JSON.parse(fs.readFileSync(target, "utf8"));
  callback(value);
  fs.writeFileSync(target, `${JSON.stringify(value)}\n`);
}

test("принимает EF-AUTH-002 exact3 observational successor", () => assert.deepEqual(validateFile(), []));

for (const [name, file, callback, expected] of [
  ["case membership", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.membership.case_ids[0] = "INVENTED"; }, /membership|schema/],
  ["node swap", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.execution.cases[0].node_id = d.execution.cases[1].node_id; }, /case result|schema/],
  ["result", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.execution.cases[0].result = "FAIL"; }, /case result|schema/],
  ["retry", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.execution.retry_count = 1; }, /schema|receipt|backlink/],
  ["runtime delta", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.metrics.delta.runtime_terminal_coverage = 2; }, /metric delta|schema/],
  ["automation double count", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.metrics.delta.automation_eligible_coverage = 2; }, /metric delta|schema/],
  ["Product credit", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.authority.product.credit = 1; }, /Product|schema/],
  ["parent oracle inheritance", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.authority.parent_oracle_inheritance_allowed = true; }, /Product\/oracle|schema/],
  ["evidence ceiling", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.execution.evidence.raw_log_available = true; }, /evidence|schema/],
  ["historical snapshot", "ef-auth-002-exact3-execution-reconciliation.json", (d) => { d.metrics.before.runtime_terminal_coverage.numerator = 3; }, /metric delta|schema/],
  ["ledger runtime", "baseline-renewal-ledger.json", (d) => { d.metrics.runtime_terminal_coverage.numerator = 4; }, /ledger metric/],
  ["source automation", "baseline-renewal-source-index.json", (d) => { d.rows["EF-AUTH-002"].accepted_record.automation.eligibility = "CANDIDATE"; }, /automation binding/],
]) test(`отклоняет ${name}`, () => {
  const root = fixture(`ef-auth-exact3-${name.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}-`);
  mutate(root, file, callback);
  assert.match(validateFile(root).join("\n"), expected);
});

test("отклоняет синхронный drift historical/current runtime narrative", () => {
  const root = fixture("ef-auth-exact3-runtime-narrative-");
  for (const file of ["baseline-renewal-ledger.json", "baseline-renewal-source-index.json"]) {
    mutate(root, file, (document) => {
      const row = file === "baseline-renewal-ledger.json"
        ? document.behaviors.find((item) => item.behavior_id === "EF-AUTH-002")
        : document.rows["EF-AUTH-002"].accepted_record;
      row.runtime_execution_history.historical_snapshot.numerator = 5;
    });
  }
  assert.match(validateFile(root).join("\n"), /historical\/current runtime narrative/);
});

test("отклоняет Product verdict в текущей ledger-строке", () => {
  const root = fixture("ef-auth-exact3-product-row-");
  mutate(root, "baseline-renewal-ledger.json", (document) => { document.product.verdict = "PASS"; });
  assert.match(validateFile(root).join("\n"), /ledger metric\/Product/);
});
