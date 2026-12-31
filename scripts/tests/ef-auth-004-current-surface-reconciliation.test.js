const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { validateFile } = require("../ef-auth-004-current-surface-reconciliation.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = ["baseline-renewal-ledger.json", "baseline-renewal-source-index.json", "ef-auth-004-current-surface-reconciliation.json", "ef-auth-004-current-surface-reconciliation.schema.json"];
function fixture(prefix) { const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); const knowledge = path.join(root, "docs", "knowledge"); fs.mkdirSync(knowledge, { recursive: true }); for (const file of FILES) fs.copyFileSync(path.join(ROOT, "docs", "knowledge", file), path.join(knowledge, file)); return root; }
function mutate(root, file, callback) { const target = path.join(root, "docs", "knowledge", file); const value = JSON.parse(fs.readFileSync(target, "utf8")); callback(value); fs.writeFileSync(target, `${JSON.stringify(value)}\n`); }
test("принимает EF-AUTH-004 current-surface reconciliation", () => assert.deepEqual(validateFile(), []));
for (const [name, file, callback, expected] of [
  ["forbidden legacy equivalence", "ef-auth-004-current-surface-reconciliation.json", (d) => { d.prohibitions.source_equivalence = "ALLOWED"; }, /prohibition/],
  ["legacy route substitution", "ef-auth-004-current-surface-reconciliation.json", (d) => { d.current_surface.editor_v3.path = "/api/library/tree"; }, /v3\/legacy/],
  ["nested credit", "baseline-renewal-source-index.json", (d) => { d.rows["EF-AUTH-004"].accepted_record.nested_cases[0].credit_allowed = true; }, /nested case/],
  ["parent oracle promotion", "baseline-renewal-source-index.json", (d) => { d.rows["EF-AUTH-004"].accepted_record.product_oracle_status = "ORACLE_REQUIRED"; }, /parent\/inventory/],
  ["wrong oracle metric", "baseline-renewal-ledger.json", (d) => { d.metrics.oracle_provenance.numerator = 106; }, /ledger metric/],
]) test(`отклоняет ${name}`, () => { const root = fixture(`ef-auth-004-${name}-`); mutate(root, file, callback); assert.match(validateFile(root).join("\n"), expected); fs.rmSync(root, { recursive: true, force: true }); });
