const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "../..");
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, "docs/knowledge", name), "utf8"));

test("принятый Product-пакет закрывает 16 исходных требований и 38 split children без implementation PASS", () => {
  const acceptance = read("product-requirement-acceptance.json");
  const requirements = read("requirements.json").requirements;
  const rows = acceptance.decisions.rows;
  assert.equal(rows.length, 16);
  assert.deepEqual(acceptance.decisions.counts, { ACCEPT: 5, SPLIT: 10, MERGE: 1, atomic_proposals: 44, split_children: 38 });
  assert.deepEqual(acceptance.implementation, { metrics_changed_by_acceptance: false, product_pass: false, product_verdict: "NOT_ISSUED" });
  const sourceIds = new Set(rows.map((row) => row.requirement_id));
  assert.equal(sourceIds.size, 16);
  for (const row of rows) {
    const requirement = requirements.find((item) => item.requirement_id === row.requirement_id);
    assert.ok(requirement, row.requirement_id);
    assert.match(row.original_row_sha256, /^[a-f0-9]{64}$/, `${row.requirement_id} original row binding`);
    if (row.recommendation === "ACCEPT") { assert.notEqual(requirement.current_version, null); assert.equal(requirement.lifecycle.kind, "accepted_narrow_version"); }
    else assert.equal(requirement.current_version, null);
    if (row.recommendation === "SPLIT") assert.deepEqual(requirement.lifecycle.child_ids, row.atomic_proposals.map((proposal) => `REQ-EDITOR-${proposal.atomic_id.replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "")}`));
    if (row.recommendation === "MERGE") { assert.equal(requirement.lifecycle.target_id, row.merge_target); assert.deepEqual(requirement.lifecycle.proposal_coverage, row.proposal_coverage); }
  }
  const childIds = rows.filter((row) => row.recommendation === "SPLIT").flatMap((row) => row.atomic_proposals.map((proposal) => `REQ-EDITOR-${proposal.atomic_id.replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "")}`));
  assert.equal(childIds.length, 38);
  assert.equal(new Set(childIds).size, 38);
  // Каталог пополняется независимо от этого пакета. Проверяем 16 исходных и 38 дочерних записей.
  const packageIds = new Set([...sourceIds, ...childIds]);
  const acceptedPackage = requirements.filter((row) => packageIds.has(row.requirement_id));
  assert.equal(acceptedPackage.length, 54);
  assert.equal(acceptedPackage.filter((row) => row.current_version !== null).length, 43);
  assert.ok(childIds.every((id) => requirements.some((row) => row.requirement_id === id && row.current_version === 1)));
  for (const row of rows.filter((item) => item.recommendation === "SPLIT")) for (const proposal of row.atomic_proposals) {
    const id = `REQ-EDITOR-${proposal.atomic_id.replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    const child = requirements.find((item) => item.requirement_id === id);
    assert.deepEqual(child.lifecycle, { kind: "split_child", parent_id: row.requirement_id, atomic_id: proposal.atomic_id });
  }
});
