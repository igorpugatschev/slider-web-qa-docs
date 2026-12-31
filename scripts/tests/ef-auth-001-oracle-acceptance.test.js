const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { validateFile } = require("../ef-auth-001-oracle-acceptance.js");

const ROOT = path.resolve(__dirname, "../..");
const FILES = [
  "docs/knowledge/ef-auth-001-oracle-acceptance.json",
  "docs/knowledge/ef-auth-001-oracle-acceptance.schema.json",
  "docs/knowledge/baseline-renewal-ledger.json",
  "docs/knowledge/baseline-renewal-source-index.json",
];

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ef-auth-oracle-"));
  for (const file of FILES) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(ROOT, file), target);
  }
  return root;
}

function mutate(root, file, change) {
  const target = path.join(root, file);
  const value = JSON.parse(fs.readFileSync(target, "utf8"));
  change(value);
  fs.writeFileSync(target, `${JSON.stringify(value)}\n`);
}

test("принимает durable exact-case oracle authority EF-AUTH-001", () => assert.deepEqual(validateFile(), []));

for (const [name, file, change, pattern] of [
  ["invented case membership", FILES[0], (value) => { value.authority_rows[0].case_id = "INVENTED"; }, /semantic|immutable/],
  ["scenario inheritance", FILES[0], (value) => { value.authority_rows[0].scenario_oracle_inheritance = true; }, /semantic|immutable/],
  ["immediate credit", FILES[0], (value) => { value.authority_rows[0].immediate_credit_allowed = true; }, /semantic|immutable/],
  ["Product verdict overclaim", FILES[2], (value) => { value.product.verdict = "PASS"; }, /Product overclaim/],
  ["runtime metric overclaim", FILES[2], (value) => { value.metrics.runtime_terminal_coverage.numerator = 1; }, /metric drift/],
  ["cleanup blocker removal", FILES[3], (value) => { delete value.rows["EF-AUTH-001"].accepted_record.cleanup_testability; }, /cleanup blocker/],
  ["wrong accepted tuple", FILES[3], (value) => { value.rows["EF-AUTH-001"].accepted_record.nested_cases[0].accepted_expected_tuple[0] = "token exists"; }, /exact case authority/],
  ["parent scenario promotion", FILES[3], (value) => { value.rows["EF-AUTH-001"].accepted_record.product_oracle_status = "PROVEN_EXPECTED"; value.rows["EF-AUTH-001"].accepted_record.credit_allowed = true; }, /parent scenario authority/],
  ["backlink hash drift", FILES[2], (value) => { value.provenance.ef_auth_001_oracle_acceptance.artifact_sha256 = "0".repeat(64); }, /backlink/],
]) test(`отклоняет ${name}`, () => {
  const root = fixture();
  mutate(root, file, change);
  assert.match(validateFile(root).join("\n"), pattern);
});
