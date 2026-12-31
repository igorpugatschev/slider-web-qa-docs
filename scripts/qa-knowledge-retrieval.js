#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const ARTIFACTS = {
  "slider-qa-requirements": { path: "./docs/knowledge/requirements.json", collection: "requirements", id: "requirement_id" },
  "slider-qa-product-decisions": { path: "./docs/knowledge/product-decisions.json", collection: "product_decisions", id: "decision_id" },
  "slider-qa-findings": { path: "./docs/knowledge/findings.json", collection: "findings", id: "finding_id" },
  "slider-qa-coverage": { path: "./docs/knowledge/coverage-ledger.json", collection: "coverage_scenarios", id: "scenario_id" },
};

function readJson(root, relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function validateKnowledgeRetrievalContract(root) {
  const errors = [];
  const add = (code, file, message) => errors.push({ code, file, line: 1, message });
  const configFile = ".context-artifacts.json";
  const benchmarkFile = "contracts/qa-knowledge-retrieval-benchmark.json";
  const config = readJson(root, configFile);
  const benchmark = readJson(root, benchmarkFile);
  const configured = new Map((config.artifacts ?? []).map((artifact) => [artifact.name, artifact]));

  if ((config.artifacts ?? []).some((artifact) => artifact.path === "./docs/knowledge")) add("KNOWLEDGE_RETRIEVAL_BROAD_ARTIFACT", configFile, "docs/knowledge must not be indexed as one artifact");
  for (const [name, expected] of Object.entries(ARTIFACTS)) {
    const artifact = configured.get(name);
    if (!artifact) add("KNOWLEDGE_RETRIEVAL_ARTIFACT_MISSING", configFile, `missing artifact ${name}`);
    else if (artifact.path !== expected.path) add("KNOWLEDGE_RETRIEVAL_ARTIFACT_PATH", configFile, `${name} must point to ${expected.path}`);
  }

  if (benchmark.schema_version !== 1 || benchmark.benchmark_kind !== "qa_knowledge_semantic_retrieval" || benchmark.acceptance_top_k !== 3) add("KNOWLEDGE_RETRIEVAL_CONTRACT", benchmarkFile, "unsupported benchmark identity or acceptance_top_k");
  if (!Array.isArray(benchmark.cases) || benchmark.cases.length !== Object.keys(ARTIFACTS).length) {
    add("KNOWLEDGE_RETRIEVAL_CASES", benchmarkFile, "benchmark must contain one case per canonical artifact");
    return errors;
  }

  const caseIds = new Set();
  const coveredArtifacts = new Set();
  for (const benchmarkCase of benchmark.cases) {
    if (!benchmarkCase || typeof benchmarkCase !== "object") {
      add("KNOWLEDGE_RETRIEVAL_CASE", benchmarkFile, "each benchmark case must be an object");
      continue;
    }
    if (typeof benchmarkCase.case_id !== "string" || caseIds.has(benchmarkCase.case_id)) add("KNOWLEDGE_RETRIEVAL_CASE_ID", benchmarkFile, `invalid or duplicate case_id ${String(benchmarkCase.case_id)}`);
    caseIds.add(benchmarkCase.case_id);
    const artifact = ARTIFACTS[benchmarkCase.artifact];
    if (!artifact || coveredArtifacts.has(benchmarkCase.artifact)) {
      add("KNOWLEDGE_RETRIEVAL_CASE_ARTIFACT", benchmarkFile, `unknown or duplicate artifact ${String(benchmarkCase.artifact)}`);
      continue;
    }
    coveredArtifacts.add(benchmarkCase.artifact);
    if (typeof benchmarkCase.query !== "string" || benchmarkCase.query.trim().split(/\s+/).length < 6) add("KNOWLEDGE_RETRIEVAL_QUERY", benchmarkFile, `${benchmarkCase.case_id} query is not meaningful natural language`);
    if (!Array.isArray(benchmarkCase.expected_ids) || benchmarkCase.expected_ids.length === 0) {
      add("KNOWLEDGE_RETRIEVAL_EXPECTED_IDS", benchmarkFile, `${benchmarkCase.case_id} has no expected_ids`);
      continue;
    }
    if (benchmarkCase.expected_ids.some((id) => benchmarkCase.query.includes(id))) add("KNOWLEDGE_RETRIEVAL_LEAK", benchmarkFile, `${benchmarkCase.case_id} leaks an expected ID into the query`);
    const ledger = readJson(root, artifact.path.replace(/^\.\//, ""));
    const ids = new Set((ledger[artifact.collection] ?? []).map((record) => record[artifact.id]));
    for (const expectedId of benchmarkCase.expected_ids) {
      if (!ids.has(expectedId)) add("KNOWLEDGE_RETRIEVAL_UNKNOWN_ID", benchmarkFile, `${benchmarkCase.case_id} references unknown ID ${expectedId}`);
    }
  }
  return errors;
}

if (require.main === module) {
  const root = path.resolve(process.argv[2] || path.join(__dirname, ".."));
  const errors = validateKnowledgeRetrievalContract(root);
  if (errors.length) {
    for (const error of errors) console.error(`${error.code} ${error.file}:${error.line} ${error.message}`);
    process.exitCode = 1;
  } else console.log(`QA KNOWLEDGE RETRIEVAL CONTRACT: PASS (${Object.keys(ARTIFACTS).length} artifacts)`);
}

module.exports = { ARTIFACTS, validateKnowledgeRetrievalContract };
