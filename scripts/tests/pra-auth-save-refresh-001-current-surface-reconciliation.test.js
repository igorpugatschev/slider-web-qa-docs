const assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process'),test=require('node:test');
const ROOT=path.resolve(__dirname,'../..'),FILES=['baseline-renewal-ledger.json','baseline-renewal-source-index.json','pra-auth-save-refresh-001-current-surface-reconciliation.json','pra-auth-save-refresh-001-current-surface-reconciliation.schema.json'];
function fixture(){const r=fs.mkdtempSync(path.join(os.tmpdir(),'pra-auth-save-refresh-001-')),k=path.join(r,'docs/knowledge');fs.mkdirSync(k,{recursive:true});for(const f of FILES)fs.copyFileSync(path.join(ROOT,'docs/knowledge',f),path.join(k,f));return r}function run(r=ROOT){return spawnSync(process.execPath,[path.join(ROOT,'scripts/pra-auth-save-refresh-001-current-surface-reconciliation.js'),r],{encoding:'utf8'})}function mut(r,f,cb,pretty=true){const p=path.join(r,'docs/knowledge',f),v=JSON.parse(fs.readFileSync(p));cb(v);fs.writeFileSync(p,JSON.stringify(v,null,pretty?2:0)+(pretty?'\n':''))}
test('принимает PRA-AUTH-SAVE-REFRESH-001 durable reconciliation',()=>assert.equal(run().status,0));
for(const[name,file,cb,re,p]of[
['surface drop',FILES[2],d=>d.current_surface_candidates.pop(),/surface|hash|schema/,true],
['surface swap',FILES[2],d=>d.current_surface_candidates.reverse(),/surface|hash|schema/,true],
['default',FILES[2],d=>d.arbitration.default_surface=d.current_surface_candidates[0].surface_id,/arbitration|hash|schema/,true],
['scenario demotion',FILES[1],d=>d.rows['PRA-AUTH-SAVE-REFRESH-001'].accepted_record.scenario.oracle.status='UNKNOWN',/scenario oracle/,true],
['exact promotion',FILES[1],d=>d.rows['PRA-AUTH-SAVE-REFRESH-001'].accepted_record.nested_cases[0].product_oracle_status='ORACLE_REQUIRED',/nested/,true],
['nested credit',FILES[1],d=>d.rows['PRA-AUTH-SAVE-REFRESH-001'].accepted_record.nested_cases[0].credit_allowed=true,/nested/,true],
['mapping',FILES[2],d=>d.current_surface_candidates[0].mapping_eligibility='ALLOWED',/surface|hash|schema/,true],
['runtime',FILES[2],d=>d.arbitration.runtime_executed=true,/arbitration|hash|schema/,true],
['state inference',FILES[2],d=>d.state_machine_catalog.status='MATCHED',/state-machine|hash|schema/,true],
['metric',FILES[0],d=>d.metrics.oracle_provenance.numerator=104,/metric/,true],
['backlink',FILES[0],d=>d.provenance.pra_auth_save_refresh_001_current_surface_reconciliation.package_sha256='0'.repeat(64),/backlink|package/,true],
['schema open',FILES[3],d=>d.additionalProperties=true,/schema/,true],
['noncanonical artifact',FILES[2],d=>{},/canonical/,false],
['noncanonical schema',FILES[3],d=>{},/canonical/,false],
])test('отклоняет '+name,()=>{const r=fixture();mut(r,file,cb,p);const x=run(r);assert.notEqual(x.status,0);assert.match(x.stderr+x.stdout,re);fs.rmSync(r,{recursive:true,force:true})});
