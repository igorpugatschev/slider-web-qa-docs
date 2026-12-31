const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { validateFile } = require("../ef-err-003-current-surface-reconciliation.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = ["baseline-renewal-ledger.json", "baseline-renewal-source-index.json", "ef-err-003-current-surface-reconciliation.json", "ef-err-003-current-surface-reconciliation.schema.json"];
function fixture(prefix) { const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); const knowledge = path.join(root, "docs", "knowledge"); fs.mkdirSync(knowledge, { recursive: true }); for (const file of FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", file), path.join(knowledge, file)); return root; }
function mutate(root, file, callback) { const target = path.join(root, "docs", "knowledge", file); const value = JSON.parse(fs.readFileSync(target, "utf8")); callback(value); fs.writeFileSync(target, `${JSON.stringify(value)}\n`); }
test("принимает EF-ERR-003 current-surface reconciliation", () => assert.deepEqual(validateFile(), []));
for (const [name, file, callback, expected] of [
  ["source surface endpoint inference", "ef-err-003-current-surface-reconciliation.json", (d) => { d.source_surface.action.transport = "POST /api/v1/other"; }, /source surface/],
  ["adjacent Flask coverage inference", "ef-err-003-current-surface-reconciliation.json", (d) => { d.adjacent_tests.flask.result = "COVERED"; }, /RESULT_MISSING/],
  ["adjacent Flask exact path", "ef-err-003-current-surface-reconciliation.json", (d) => { d.adjacent_tests.flask.path = "tests/test_error.py"; }, /RESULT_MISSING/],
  ["source-to-oracle inference", "ef-err-003-current-surface-reconciliation.json", (d) => { d.durable_guards.source_surface_to_oracle_inference = "ALLOWED"; }, /prohibition/],
  ["exact mapping", "ef-err-003-current-surface-reconciliation.json", (d) => { d.authority.exact_case_mapping_created = true; }, /mapping/],
  ["package mapping selection", "ef-err-003-current-surface-reconciliation.json", (d) => { d.non_claims.frozen_id_mapping_selected = true; }, /non-claim/],
  ["nested credit", "baseline-renewal-source-index.json", (d) => { d.rows["EF-ERR-003"].accepted_record.nested_cases[0].credit_allowed = true; }, /nested case/],
  ["parent oracle promotion", "baseline-renewal-source-index.json", (d) => { d.rows["EF-ERR-003"].accepted_record.provenance.oracle.status = "ORACLE_REQUIRED"; }, /parent oracle/],
  ["wrong oracle metric", "baseline-renewal-ledger.json", (d) => { d.metrics.oracle_provenance.numerator = 104; }, /ledger metric/],
]) test(`отклоняет ${name}`, () => { const root = fixture(`ef-err-003-${name}-`); mutate(root, file, callback); assert.match(validateFile(root).join("\n"), expected); fs.rmSync(root, { recursive: true, force: true }); });
