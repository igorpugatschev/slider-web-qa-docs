const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const ROOT = path.resolve(__dirname, "../..");

test("codemap.html содержит канонический codemap.json с SHA binding", () => {
  const json = fs.readFileSync(path.join(ROOT, "docs/codemap/codemap.json"), "utf8");
  const html = fs.readFileSync(path.join(ROOT, "docs/codemap/codemap.html"), "utf8");
  const embedded = html.match(/<script id="codemap-data" type="application\/json">([\s\S]*?)<\/script>/)?.[1];
  const declared = html.match(/<meta name="codemap-json-sha256" content="([a-f0-9]{64})">/)?.[1];
  assert.equal(embedded, json.trim());
  assert.equal(declared, crypto.createHash("sha256").update(json).digest("hex"));
  assert.deepEqual(JSON.parse(embedded), JSON.parse(json));
});

test("codemap фиксирует точное множество dirty paths без усечения первого пути", () => {
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/codemap/codemap.json"), "utf8"));
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/codemap/codemap.lock"), "utf8"));
  const mapPaths = map.dirty_paths || [];
  const lockPaths = lock.dirty_paths || [];
  assert.ok(!mapPaths.some((item) => item.startsWith("ocs/")));
  assert.deepEqual(lockPaths, mapPaths);
  if (map.generation_state === "dirty-authored-snapshot") {
    assert.ok(mapPaths.includes("docs/codemap/codemap.html"));
  } else {
    assert.deepEqual(mapPaths, []);
  }
});
