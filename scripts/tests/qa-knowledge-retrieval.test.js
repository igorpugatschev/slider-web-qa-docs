const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { validateKnowledgeRetrievalContract } = require("../qa-knowledge-retrieval.js");

const ROOT = path.resolve(__dirname, "../..");

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-knowledge-retrieval-"));
  for (const relativePath of [
    ".context-artifacts.json",
    "contracts/qa-knowledge-retrieval-benchmark.json",
    "docs/knowledge/requirements.json",
    "docs/knowledge/product-decisions.json",
    "docs/knowledge/findings.json",
    "docs/knowledge/coverage-ledger.json",
  ]) {
    const target = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(ROOT, relativePath), target);
  }
  return root;
}

test("принимает четыре узких knowledge artifacts и natural-language benchmark", () => {
  assert.deepEqual(validateKnowledgeRetrievalContract(ROOT), []);
});

test("отклоняет возврат к широкому docs/knowledge artifact", () => {
  const root = fixture();
  const file = path.join(root, ".context-artifacts.json");
  const config = JSON.parse(fs.readFileSync(file, "utf8"));
  config.artifacts.push({ name: "slider-qa-accepted-knowledge", path: "./docs/knowledge" });
  fs.writeFileSync(file, JSON.stringify(config));
  assert.ok(validateKnowledgeRetrievalContract(root).some((error) => error.code === "KNOWLEDGE_RETRIEVAL_BROAD_ARTIFACT"));
});

test("отклоняет benchmark, который подсказывает модели expected ID", () => {
  const root = fixture();
  const file = path.join(root, "contracts/qa-knowledge-retrieval-benchmark.json");
  const benchmark = JSON.parse(fs.readFileSync(file, "utf8"));
  benchmark.cases[0].query += ` ${benchmark.cases[0].expected_ids[0]}`;
  fs.writeFileSync(file, JSON.stringify(benchmark));
  assert.ok(validateKnowledgeRetrievalContract(root).some((error) => error.code === "KNOWLEDGE_RETRIEVAL_LEAK"));
});

test("отклоняет expected ID, которого нет в каноническом ledger", () => {
  const root = fixture();
  const file = path.join(root, "contracts/qa-knowledge-retrieval-benchmark.json");
  const benchmark = JSON.parse(fs.readFileSync(file, "utf8"));
  benchmark.cases[0].expected_ids = ["REQ-NOT-EXISTS-001"];
  fs.writeFileSync(file, JSON.stringify(benchmark));
  assert.ok(validateKnowledgeRetrievalContract(root).some((error) => error.code === "KNOWLEDGE_RETRIEVAL_UNKNOWN_ID"));
});
