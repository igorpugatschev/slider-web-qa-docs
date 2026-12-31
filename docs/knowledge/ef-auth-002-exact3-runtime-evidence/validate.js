#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const DIR = __dirname;
const WORKSPACE_ROOT = path.resolve(DIR, "../../../..");
const FRAMEWORK_ROOT = process.env.SLIDER_AUTOTESTS_ROOT || path.join(WORKSPACE_ROOT, "slider-autotests");
const FILES = ["adversarial-results.json", "adversarial.js", "manifest.json", "receipt.json", "receipt.schema.json", "validate.js"];
const NON_SELF = FILES.filter((name) => name !== "manifest.json");
const RECEIPT_SHA = "cd3dae9d8befa22424a3ae08744c46dfe8a477453db3239eaef772982fa8b776";
const SCHEMA_SHA = "7c9d65d8c2eda576431fd2803b679279d1576e30772fc7bc899ed5cd9ece0037";

function fail(message) { throw new Error(message); }
function read(name) { return fs.readFileSync(path.join(DIR, name)); }
function json(name) { return JSON.parse(read(name).toString("utf8")); }
function sha(bytes) { return crypto.createHash("sha256").update(bytes).digest("hex"); }
function canonical(name) {
  const bytes = read(name);
  const expected = Buffer.from(JSON.stringify(JSON.parse(bytes.toString("utf8"))) + "\n");
  if (!bytes.equals(expected)) fail(`${name}: не compact canonical JSON+LF`);
}
function eq(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) fail(`${label}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`);
}
function resolveJsonschemaPython() {
  const roots = [
    process.env.SLIDER_AUTOTESTS_ROOT,
    path.join(WORKSPACE_ROOT, "slider-autotests"),
    path.resolve(process.cwd()),
  ].filter(Boolean).map((root) => path.resolve(root));
  const candidates = [...new Set(roots.map((root) => path.join(root, ".venv", "bin", "python")))];
  const python = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile() && (fs.statSync(candidate).mode & 0o111));
  if (!python) fail(`VENV BLOCKED: jsonschema runtime is unavailable; expected repository .venv at ${candidates.join(", ")}; system Python fallback is forbidden`);
  return python;
}
function applySchema(receiptPath = path.join(DIR, "receipt.json"), schemaPath = path.join(DIR, "receipt.schema.json")) {
  const python = resolveJsonschemaPython();
  const source = "import json,sys; from jsonschema import Draft202012Validator; s=json.load(open(sys.argv[1])); r=json.load(open(sys.argv[2])); Draft202012Validator.check_schema(s); e=sorted(Draft202012Validator(s).iter_errors(r),key=lambda x:list(x.path)); print('\\n'.join(f'{list(x.path)}: {x.message}' for x in e)); sys.exit(bool(e))";
  const result = cp.spawnSync(python, ["-c", source, schemaPath, receiptPath], { encoding: "utf8" });
  if (result.status !== 0) fail(`Draft2020 schema validation failed: ${(result.stdout || result.stderr).trim()}`);
}
function validateReceipt(receipt, schema, options = {}) {
  const exactCases = [
    ["B1-CASE-EF-AUTH-002-01", "tests/test_auth_ef_auth_002_case01.py::test_valid_token_is_verified_and_reads_same_identity", "tests/test_auth_ef_auth_002_case01.py", "4b240b452340e3e7df1f082dc8eb7a778a162bfb583ad8ed91fefdc1a19fe96c", "PASS", 3],
    ["B1-CASE-EF-AUTH-002-02", "tests/test_auth_ef_auth_002_case02.py::test_invalid_token_is_denied_without_identity_or_protected_payload", "tests/test_auth_ef_auth_002_case02.py", "5cda9d528b2268015d39622950be273b9bc796c01ac0a03d6c3b41d517bf4886", "PASS", 1],
    ["B1-CASE-EF-AUTH-002-03", "tests/test_auth_ef_auth_002_case03.py::test_refresh_rotates_access_and_preserves_identity", "tests/test_auth_ef_auth_002_case03.py", "6f66bbc6032d824b6b182877a34580f21f372cdbcdacf00a68fe400c4dd1445f", "PASS", 4]
  ];
  eq(receipt.framework.tests.map((t) => [t.case_id, t.node_id, t.path, t.sha256, t.outcome, t.request_budget]), exactCases, "exact3 case binding");
  const command = `env -u SSL_CERT_FILE .venv/bin/python -m pytest ${exactCases.map((x) => x[1]).join(" ")} -v --junitxml=.reports/baseline-renewal/ef-auth-002-exact3-20260818-r1/junit.xml`;
  eq(receipt.run, {run_id:"EF-AUTH-002-EXACT3-20260818-R1",attempt:1,retry_count:0,recovery_count:0,command,collected:3,executed:3,exit_code:0,pytest_duration_seconds:2.59,outer_wall_seconds:3.054}, "run contract");
  eq(receipt.framework.request_budget_total, 8, "request total");
  eq(receipt.framework.tests.reduce((n, t) => n + t.request_budget, 0), 8, "derived request total");
  eq(receipt.framework.reviewed_base_head, "324c8e075fd1d986fdd59d1dc763f83b7bcad87c", "reviewed base");
  eq(receipt.framework.worktree_state, "DIRTY_REVIEWED_BASE", "dirty honesty");
  eq(receipt.environment, {test_env:"stage",target:"https://staging.example.internal",context7:{calls:0,fallback_reason:"native-tools-unavailable"}}, "environment/context7");
  eq(receipt.claim_ceiling.classification, "CURRENT_JWT_CONTRACT_CHARACTERIZATION_ONLY", "classification");
  eq([receipt.claim_ceiling.accepted_case_mapping_credit,receipt.claim_ceiling.automation_credit,receipt.claim_ceiling.runtime_credit,receipt.claim_ceiling.product_verdict], [0,0,0,"NOT_ISSUED"], "credit/verdict ceiling");
  eq([receipt.claim_ceiling.server_revoke_claimed,receipt.claim_ceiling.zero_session_claimed,receipt.claim_ceiling.client_close_only], [false,false,true], "session ceiling");
  eq(receipt.metric_delta, {accepted_case_mapping:0,automation:0,runtime:0,product:0}, "metric delta");
  eq(receipt.evidence.raw_terminal_log_persisted, false, "raw log honesty");
  validateSnapshotContract(receipt.reviewed_framework_snapshot);
  if (sha(Buffer.from(JSON.stringify(receipt) + "\n")) !== RECEIPT_SHA) fail("receipt content drift");
  if (sha(Buffer.from(JSON.stringify(schema) + "\n")) !== SCHEMA_SHA) fail("schema weakening/drift");
  if (options.external !== false) validateExternal(receipt, exactCases);
}
function validateSnapshotContract(snapshot) {
  const expectedStatus = [
    [" M",".gitlab-ci.yml",5783,"2a8ba98aaf032fbfc13b988595654346587b27b3dccad38c30dba673b8671209"],
    [" M","README.md",37677,"4c0b69b439378710f4e68d1e6313780171cd14e57131bae9ab5323038a368efb"],
    [" M","config/test_layers.yaml",96810,"c5de742a1c204b162db9f0f19b07ec89c4bc486045425a4bd98439782abaf5d2"],
    [" M","docs/analysis/test_inventory.json",456,"cab77d1593e5373990b0c85b0b0042e6e5e7d27516c34818813e6cd5e39e5064"],
    [" M","docs/analysis/test_inventory.md",1169,"ee57b1529b73d442abe8e251aa4bafb4c21f67231da16cb69c352bb522826509"],
    [" M","docs/analysis/test_layer_inventory.json",414,"9a083d5e10b26e72400684cb0c1482a3ec86b6c7229d5721b8f82aa9513a64ed"],
    [" M","docs/analysis/test_layer_inventory.md",709,"4b9e2f1906dc813729f7618da0163075ea33ba2f6158343d0155d39280f3863e"],
    [" M","docs/codemap/codemap.html",28728,"a5d96029149dff1e97091f48b8b2a19d65833b9019659e12b8e4954224641eeb"],
    [" M","docs/codemap/codemap.json",25480,"5233245720b669c2921f380896bdaf3fd0a3c24c3272b78a692d349b64a08a22"],
    [" M","docs/codemap/codemap.lock",7371,"60afeb92b87b8914e77c31f9ce53664c7425ec5c07bd8b32d778b1fb6a49a38b"],
    [" M","impact_mapping.json",156099,"fd649204f31040cd9ea3714ed601845aae9d07ac80392895b80b2288c723ec92"],
    [" M","models/auth.py",1473,"15bb94d6d85501a0fcb94cd7500a90bae793f6c34d58c3afdf07a1cfdb861494"],
    ["??","tests/test_auth_ef_auth_002_case01.py",2922,"4b240b452340e3e7df1f082dc8eb7a778a162bfb583ad8ed91fefdc1a19fe96c"],
    ["??","tests/test_auth_ef_auth_002_case02.py",1733,"5cda9d528b2268015d39622950be273b9bc796c01ac0a03d6c3b41d517bf4886"],
    ["??","tests/test_auth_ef_auth_002_case03.py",3955,"6f66bbc6032d824b6b182877a34580f21f372cdbcdacf00a68fe400c4dd1445f"]
  ];
  eq(snapshot.base_head, "324c8e075fd1d986fdd59d1dc763f83b7bcad87c", "snapshot base");
  eq(snapshot.status_entries.map((x)=>[x.status,x.path,x.bytes,x.sha256]), expectedStatus, "exact15 reviewed status");
  eq(snapshot.status_entries.filter((x)=>x.path.startsWith("docs/codemap/")).length, 3, "codemap trio cardinality");
  eq(snapshot.status_entries.filter((x)=>!x.path.startsWith("docs/codemap/")).length, 12, "non-codemap cardinality");
  const exactIncluded = ["tests/test_auth_ef_auth_002_case01.py","tests/test_auth_ef_auth_002_case02.py","tests/test_auth_ef_auth_002_case03.py"];
  eq(snapshot.codemap_lock, {path:"docs/codemap/codemap.lock",bytes:7371,sha256:"60afeb92b87b8914e77c31f9ce53664c7425ec5c07bd8b32d778b1fb6a49a38b",generated_from_commit:"324c8e075fd1d986fdd59d1dc763f83b7bcad87c",generated_on_branch:"main",source_worktree_before_generation:"dirty_ef_auth_002_revision_snapshot",stale_modules:[],included_untracked_authored_paths:exactIncluded,tracked_path_count:401,repository_fingerprint:"83ab30447280fdec63e2b3e02b116d7eb38f8e856cd22bfef4bc243c8c8b96fa"}, "codemap lock semantics");
  const expectedDeps = [
    ["models/auth.py",1473,"15bb94d6d85501a0fcb94cd7500a90bae793f6c34d58c3afdf07a1cfdb861494"],
    ["clients/api_client.py",2700,"2a9301d288e50a307ebeb2bcad906e3c76ad1af7d671d4a3a8aa4c9909985a62"],
    ["utils/runtime_output_redaction.py",15991,"d3c82d655be6ce67873a5074c96c08c569f0e2d363ddf5aa34e9ac699f85628c"],
    ["config/settings.py",5972,"225c0f844386e17e40b63d37881ee1c1c8b3d82b295dee0cfee9b970130f70b5"],
    ["models/user.py",1088,"7eea697ee1ba6109a92e66ffb209d7d3aa26484a3f5d84b26732a28c33e31b8d"],
    ["tests/test_auth_ef_auth_002_case01.py",2922,"4b240b452340e3e7df1f082dc8eb7a778a162bfb583ad8ed91fefdc1a19fe96c"],
    ["tests/test_auth_ef_auth_002_case02.py",1733,"5cda9d528b2268015d39622950be273b9bc796c01ac0a03d6c3b41d517bf4886"],
    ["tests/test_auth_ef_auth_002_case03.py",3955,"6f66bbc6032d824b6b182877a34580f21f372cdbcdacf00a68fe400c4dd1445f"]
  ];
  eq(snapshot.dependencies.map((x)=>[x.path,x.bytes,x.sha256]), expectedDeps, "dependency closure");
}
function validateExternal(receipt, exactCases) {
  const head = cp.spawnSync("git", ["rev-parse", "HEAD"], { cwd: FRAMEWORK_ROOT, encoding:"utf8" });
  if (head.status !== 0 || head.stdout.trim() !== receipt.framework.reviewed_base_head) fail("framework HEAD drift");
  for (const test of receipt.framework.tests) {
    const bytes = fs.readFileSync(path.join(FRAMEWORK_ROOT, test.path));
    if (sha(bytes) !== test.sha256) fail(`${test.path}: source hash drift`);
  }
  validateFrameworkSnapshotExternal(receipt.reviewed_framework_snapshot);
  const junitPath = path.join(FRAMEWORK_ROOT, receipt.evidence.junit.path);
  const junit = fs.readFileSync(junitPath);
  if (sha(junit) !== receipt.evidence.junit.sha256 || junit.length !== receipt.evidence.junit.bytes) fail("JUnit bytes/hash drift");
  const xml = junit.toString("utf8");
  for (const [key, attr] of [["testcases","tests"],["failures","failures"],["errors","errors"],["skipped","skipped"]]) {
    const match = xml.match(new RegExp(`${attr}="(\\d+)"`));
    if (!match || Number(match[1]) !== receipt.evidence.junit[key]) fail(`JUnit ${key} drift`);
  }
  const observed = [...xml.matchAll(/<testcase classname="([^"]+)" name="([^"]+)"/g)].map((m) => `${m[1].replace(/^tests\./,"tests/").replace(/\./g,"/")}.py::${m[2]}`);
  eq(observed, exactCases.map((x) => x[1]), "JUnit exact node order");
  const scans = {
    email:(xml.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)||[]).length,
    bearer:(xml.match(/Bearer\s+[A-Za-z0-9._-]+/gi)||[]).length,
    access_token:(xml.match(/access[_-]?token\s*[=:]\s*[^<\s]+/gi)||[]).length,
    refresh_token:(xml.match(/refresh[_-]?token\s*[=:]\s*[^<\s]+/gi)||[]).length,
    password:(xml.match(/password\s*[=:]\s*[^<\s]+/gi)||[]).length
  };
  eq(scans, {email:0,bearer:0,access_token:0,refresh_token:0,password:0}, "reproduced leak scan");
}
function validateFrameworkSnapshotExternal(snapshot) {
  const status = cp.spawnSync("git", ["status","--porcelain=v1","-z"], {cwd:FRAMEWORK_ROOT});
  if (status.status !== 0) fail("cannot derive framework status");
  const records = status.stdout.toString("utf8").split("\0").filter(Boolean).map((record)=>({status:record.slice(0,2),path:record.slice(3)}));
  eq(records, snapshot.status_entries.map((x)=>({status:x.status,path:x.path})), "recomputed exact15 status");
  for (const item of [...snapshot.status_entries,...snapshot.dependencies]) {
    const bytes = fs.readFileSync(path.join(FRAMEWORK_ROOT,item.path));
    if (bytes.length !== item.bytes || sha(bytes) !== item.sha256) fail(`${item.path}: reviewed bytes/hash drift`);
  }
  const lockBytes = fs.readFileSync(path.join(FRAMEWORK_ROOT,snapshot.codemap_lock.path));
  if (lockBytes.length !== snapshot.codemap_lock.bytes || sha(lockBytes) !== snapshot.codemap_lock.sha256) fail("codemap.lock bytes/hash drift");
  const lock = JSON.parse(lockBytes.toString("utf8"));
  for (const key of ["generated_from_commit","generated_on_branch","source_worktree_before_generation","stale_modules","included_untracked_authored_paths","tracked_path_count","repository_fingerprint"])
    eq(lock[key],snapshot.codemap_lock[key],`codemap.lock ${key}`);
  const tracked = cp.spawnSync("git",["ls-files","-z"],{cwd:FRAMEWORK_ROOT});
  if (tracked.status !== 0) fail("cannot derive tracked files");
  const included = snapshot.codemap_lock.included_untracked_authored_paths;
  const excluded = (p) => ["docs/codemap/",".git/",".venv/","vendor/","build/","dist/","cache/",".cache/","generated/",".reports/"].some((prefix)=>p.startsWith(prefix));
  const paths = [...new Set([...tracked.stdout.toString("utf8").split("\0").filter(Boolean),...included])].filter((p)=>!excluded(p)).sort();
  eq(paths.length,snapshot.codemap_lock.tracked_path_count,"recomputed tracked path count");
  const digest = crypto.createHash("sha256");
  for (const relative of paths) digest.update(relative).update("\0").update(sha(fs.readFileSync(path.join(FRAMEWORK_ROOT,relative)))).update("\n");
  eq(digest.digest("hex"),snapshot.codemap_lock.repository_fingerprint,"recomputed repository fingerprint");
}
function validateManifest() {
  const actual = fs.readdirSync(DIR).filter((x) => fs.statSync(path.join(DIR,x)).isFile()).sort();
  eq(actual, FILES, "exact directory file set");
  const manifest = json("manifest.json");
  eq(manifest.schema_version, "1.0.0", "manifest schema");
  eq(manifest.package_id, "EF-AUTH-002-EXACT3-RUNTIME-EVIDENCE-20260818-R1", "manifest package");
  eq(manifest.files.map((x) => x.path), NON_SELF, "manifest non-self closure");
  for (const entry of manifest.files) {
    const bytes = read(entry.path);
    if (entry.bytes !== bytes.length || entry.sha256 !== sha(bytes)) fail(`${entry.path}: manifest drift`);
  }
}
function rebuild() {
  const results = require("./adversarial.js").run();
  fs.writeFileSync(path.join(DIR,"adversarial-results.json"), JSON.stringify(results) + "\n");
  const files = NON_SELF.map((name) => ({path:name,bytes:read(name).length,sha256:sha(read(name))}));
  fs.writeFileSync(path.join(DIR,"manifest.json"), JSON.stringify({schema_version:"1.0.0",package_id:"EF-AUTH-002-EXACT3-RUNTIME-EVIDENCE-20260818-R1",files}) + "\n");
}
function main() {
  if (process.argv.includes("--rebuild")) rebuild();
  ["receipt.json","receipt.schema.json","adversarial-results.json","manifest.json"].forEach(canonical);
  if (sha(read("receipt.json")) !== RECEIPT_SHA || sha(read("receipt.schema.json")) !== SCHEMA_SHA) fail("pinned receipt/schema hash drift");
  applySchema();
  validateReceipt(json("receipt.json"), json("receipt.schema.json"));
  const results = json("adversarial-results.json");
  if (results.status !== "PASS" || results.rejected !== results.total || results.total !== 24) fail("adversarial result must be PASS 24/24");
  validateManifest();
  console.log("PASS EF-AUTH-002 exact3 runtime evidence; exact15 snapshot; adversarial 24/24; Product/metrics delta 0");
}
module.exports = { validateReceipt, sha, RECEIPT_SHA, SCHEMA_SHA };
if (require.main === module) { try { main(); } catch (error) { console.error(`FAIL: ${error.message}`); process.exit(1); } }
