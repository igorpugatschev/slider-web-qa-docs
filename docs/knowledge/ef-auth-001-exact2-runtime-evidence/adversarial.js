"use strict";
const fs=require("fs"),path=require("path"),{validateReceipt,schemaErrors,validateSchemaContract}=require("./validate.js"),base=JSON.parse(fs.readFileSync(path.join(__dirname,"receipt.json"))),schemaBase=JSON.parse(fs.readFileSync(path.join(__dirname,"receipt.schema.json"))),clone=()=>JSON.parse(JSON.stringify(base));
const tests=[
 ["raw-log-overclaim",r=>{r.evidence.raw_terminal_log_persisted=true}],
 ["invented-raw-hash",r=>{r.evidence.raw_terminal_log_sha256="0".repeat(64)}],
 ["invented-timestamp",r=>{r.evidence.started_at="2026-08-17T00:00:00Z"}],
 ["collection-drift",r=>{r.execution.collected=3}],
 ["result-drift",r=>{r.execution.cases[1].result="FAIL"}],
 ["retry-overclaim",r=>{r.execution.retries=1}],
 ["http-count-drift",r=>{r.execution.http_calls.total=4}],
 ["case-swap",r=>{r.execution.cases.reverse()}],
 ["framework-sha-drift",r=>{r.framework.content_commit="0".repeat(40)}],
 ["oracle-hash-drift",r=>{r.oracle.artifact_sha256="0".repeat(64)}],
 ["revoke-overclaim",r=>{r.cleanup.logout_or_revoke_executed=true}],
 ["product-verdict-overclaim",r=>{r.verdict.product_verdict="PASS"}],
 ["runtime-credit-overclaim",r=>{r.metrics.runtime_terminal_coverage.applied_delta=2}],
 ["automation-credit-overclaim",r=>{r.metrics.automation_eligible_coverage.applied_delta=1}],
 ["extra-property",r=>{r.runtime_sha="invented"}],
 ["receipt-schema-incompatibility",r=>{r.evidence.claim_ceiling=7}]
];
const cases=tests.map(([id,mutate])=>{const r=clone();mutate(r);const errors=[...validateReceipt(r),...schemaErrors(r,schemaBase)];return{id,rejected:errors.length>0}});const weakened=JSON.parse(JSON.stringify(schemaBase));delete weakened.properties.evidence.properties.kind.const;cases.push({id:"synchronized-schema-weakening",rejected:validateSchemaContract(weakened).length>0});const rejected=cases.filter(x=>x.rejected).length,out={schema_version:"ef-auth-001-exact2-runtime-evidence-adversarial-v1",status:rejected===cases.length?"PASS":"FAIL",total:cases.length,rejected,cases};process.stdout.write(JSON.stringify(out)+"\n");if(out.status!=="PASS")process.exit(1);
