#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { validateReceipt } = require("./validate.js");
const DIR = __dirname;
const base = JSON.parse(fs.readFileSync(path.join(DIR,"receipt.json"),"utf8"));
const schema = JSON.parse(fs.readFileSync(path.join(DIR,"receipt.schema.json"),"utf8"));
const clone = (value) => JSON.parse(JSON.stringify(value));

const mutations = [
  ["node-swap", (r) => { [r.framework.tests[0].node_id,r.framework.tests[1].node_id]=[r.framework.tests[1].node_id,r.framework.tests[0].node_id]; }],
  ["case-id-drift", (r) => { r.framework.tests[0].case_id="B1-CASE-EF-AUTH-002-99"; }],
  ["outcome-fail", (r) => { r.framework.tests[1].outcome="FAIL"; }],
  ["collected-overclaim", (r) => { r.run.collected=4; }],
  ["retry-overclaim", (r) => { r.run.retry_count=1; }],
  ["recovery-overclaim", (r) => { r.run.recovery_count=1; }],
  ["case-budget-drift", (r) => { r.framework.tests[2].request_budget=5; }],
  ["total-budget-drift", (r) => { r.framework.request_budget_total=9; }],
  ["accepted-mapping-credit", (r) => { r.claim_ceiling.accepted_case_mapping_credit=3; }],
  ["automation-credit", (r) => { r.claim_ceiling.automation_credit=1; }],
  ["runtime-credit", (r) => { r.claim_ceiling.runtime_credit=3; }],
  ["product-verdict", (r) => { r.claim_ceiling.product_verdict="PASS"; }],
  ["server-revoke-overclaim", (r) => { r.claim_ceiling.server_revoke_claimed=true; }],
  ["zero-session-overclaim", (r) => { r.claim_ceiling.zero_session_claimed=true; }],
  ["raw-log-overclaim", (r) => { r.evidence.raw_terminal_log_persisted=true; }],
  ["context7-call-overclaim", (r) => { r.environment.context7.calls=1; }],
  ["framework-clean-overclaim", (r) => { r.framework.worktree_state="CLEAN"; }],
  ["schema-weakening", (_r,s) => { delete s.properties.claim_ceiling.properties.product_verdict.const; }],
  ["snapshot-path-drop", (r) => { r.reviewed_framework_snapshot.status_entries.pop(); }],
  ["snapshot-path-add", (r) => { r.reviewed_framework_snapshot.status_entries.push(clone(r.reviewed_framework_snapshot.status_entries[0])); }],
  ["snapshot-path-swap", (r) => { [r.reviewed_framework_snapshot.status_entries[0].path,r.reviewed_framework_snapshot.status_entries[1].path]=[r.reviewed_framework_snapshot.status_entries[1].path,r.reviewed_framework_snapshot.status_entries[0].path]; }],
  ["codemap-lock-drift", (r) => { r.reviewed_framework_snapshot.codemap_lock.sha256="0".repeat(64); }],
  ["repository-fingerprint-drift", (r) => { r.reviewed_framework_snapshot.codemap_lock.repository_fingerprint="0".repeat(64); }],
  ["model-dependency-drift", (r) => { r.reviewed_framework_snapshot.dependencies[0].sha256="0".repeat(64); }]
];
function run() {
  const cases = mutations.map(([id, mutate]) => {
    const receipt = clone(base); const receiptSchema = clone(schema); mutate(receipt,receiptSchema);
    try { validateReceipt(receipt,receiptSchema,{external:false}); return {id,status:"ACCEPTED_IN_ERROR"}; }
    catch (_error) { return {id,status:"REJECTED"}; }
  });
  const rejected = cases.filter((x) => x.status === "REJECTED").length;
  return {schema_version:"1.0.0",status:rejected===cases.length?"PASS":"FAIL",total:cases.length,rejected,cases};
}
if (require.main === module) process.stdout.write(JSON.stringify(run())+"\n");
module.exports = { run };
