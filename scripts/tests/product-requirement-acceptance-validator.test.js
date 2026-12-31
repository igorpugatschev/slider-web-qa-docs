const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { validate } = require("../product-requirement-acceptance.js");

const root = path.resolve(__dirname, "../..");
const load = (name) => JSON.parse(fs.readFileSync(path.join(root, "docs/knowledge", name), "utf8"));
const clone = (value) => JSON.parse(JSON.stringify(value));
const document = load("product-requirement-acceptance.json");
const schema = load("product-requirement-acceptance.schema.json");

test("принимает точный Product requirement acceptance", () => assert.deepEqual(validate(document, schema), []));

for (const [name, mutate, pattern] of [
  ["Product PASS", (value) => { value.implementation.product_pass = true; }, /schema|implementation/],
  ["metric credit", (value) => { value.implementation.metrics_changed_by_acceptance = true; }, /schema|implementation/],
  ["decision count", (value) => { value.decisions.counts.SPLIT = 9; }, /schema|counts/],
  ["row drop", (value) => { value.decisions.rows.pop(); }, /schema|population|membership/],
  ["split child", (value) => { value.decisions.rows.find((row) => row.recommendation === "SPLIT").atomic_proposals.pop(); }, /schema|membership|children/],
  ["merge target", (value) => { value.decisions.rows.find((row) => row.recommendation === "MERGE").merge_target = "REQ-EDITOR-AUTH-SAVE-REFRESH-001"; }, /schema|membership|merge/],
]) test(`отклоняет ${name}`, () => { const value = clone(document); mutate(value); assert.match(validate(value, schema).join("\n"), pattern); });

test("отклоняет синхронную подмену acceptance и const-schema", () => {
  const value = clone(document);
  const synchronizedSchema = clone(schema);
  value.implementation.product_pass = true;
  synchronizedSchema.const = value;
  assert.match(validate(value, synchronizedSchema).join("\n"), /implementation authority drift/);
});
