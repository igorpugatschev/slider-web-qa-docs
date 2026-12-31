const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { validateFile } = require("../ef-err-002-current-surface-reconciliation.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = ["baseline-renewal-ledger.json", "baseline-renewal-source-index.json", "ef-err-002-current-surface-reconciliation.json", "ef-err-002-current-surface-reconciliation.schema.json"];
function fixture(prefix) { const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); const knowledge = path.join(root, "docs", "knowledge"); fs.mkdirSync(knowledge, { recursive: true }); for (const file of FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", file), path.join(knowledge, file)); return root; }
function mutate(root, file, callback) { const target = path.join(root, "docs", "knowledge", file); const value = JSON.parse(fs.readFileSync(target, "utf8")); callback(value); fs.writeFileSync(target, `${JSON.stringify(value)}\n`); }
test("принимает EF-ERR-002 current-surface reconciliation", () => assert.deepEqual(validateFile(), []));
for (const [name, file, callback, expected] of [
  ["candidate default", "ef-err-002-current-surface-reconciliation.json", (d) => { d.candidate_selection.default_candidate = d.candidate_selection.candidates[0].id; }, /candidate surface/],
  ["candidate drop", "ef-err-002-current-surface-reconciliation.json", (d) => { d.candidate_selection.candidates.pop(); }, /candidate surface/],
  ["candidate exact mapping", "ef-err-002-current-surface-reconciliation.json", (d) => { d.candidate_selection.candidates[0].exact_case_mapping = true; }, /candidate surface/],
  ["frontend-backend inference", "ef-err-002-current-surface-reconciliation.json", (d) => { d.durable_guards.frontend_backend_inference = "ALLOWED"; }, /prohibition/],
  ["adjacent exact mapping", "ef-err-002-current-surface-reconciliation.json", (d) => { d.package_prohibitions.adjacent_test_exact_mapping = "ALLOWED"; }, /prohibition/],
  ["nested credit", "baseline-renewal-source-index.json", (d) => { d.rows["EF-ERR-002"].accepted_record.nested_cases[0].credit_allowed = true; }, /nested case/],
  ["parent oracle promotion", "baseline-renewal-source-index.json", (d) => { d.rows["EF-ERR-002"].accepted_record.provenance.oracle.status = "ORACLE_REQUIRED"; }, /parent oracle/],
  ["wrong oracle metric", "baseline-renewal-ledger.json", (d) => { d.metrics.oracle_provenance.numerator = 104; }, /ledger metric/],
]) test(`отклоняет ${name}`, () => { const root = fixture(`ef-err-002-${name}-`); mutate(root, file, callback); assert.match(validateFile(root).join("\n"), expected); fs.rmSync(root, { recursive: true, force: true }); });
