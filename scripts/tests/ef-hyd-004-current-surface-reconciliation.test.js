const assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process'),test=require('node:test');
const ROOT=path.resolve(__dirname,'../..'),FILES=['baseline-renewal-ledger.json','baseline-renewal-source-index.json','ef-hyd-004-current-surface-reconciliation.json','ef-hyd-004-current-surface-reconciliation.schema.json'];
function fixture(){const r=fs.mkdtempSync(path.join(os.tmpdir(),'hyd004-')),k=path.join(r,'docs/knowledge');fs.mkdirSync(k,{recursive:true});for(const f of FILES)fs.copyFileSync(path.join(ROOT,'docs/knowledge',f),path.join(k,f));return r}function run(r=ROOT){return spawnSync(process.execPath,[path.join(ROOT,'scripts/ef-hyd-004-current-surface-reconciliation.mjs'),r],{encoding:'utf8'})}function mutate(r,f,cb){const p=path.join(r,'docs/knowledge',f),v=JSON.parse(fs.readFileSync(p));cb(v);fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n')}
test('принимает EF-HYD-004 durable reconciliation',()=>assert.equal(run().status,0));
for(const [name,file,cb,re] of [
['candidate drop','ef-hyd-004-current-surface-reconciliation.json',d=>d.current_surface_candidates.pop(),/partition|hash|schema/],
['candidate swap','ef-hyd-004-current-surface-reconciliation.json',d=>d.current_surface_candidates.reverse(),/hash|schema|drift/],
['default surface','ef-hyd-004-current-surface-reconciliation.json',d=>d.non_equivalence.default_surface=d.current_surface_candidates[0].surface_id,/default|hash|schema/],
['parent promotion','baseline-renewal-source-index.json',d=>d.rows['EF-HYD-004'].accepted_record.provenance.oracle.status='ORACLE_REQUIRED',/parent oracle/],
['copy paste false mapping','ef-hyd-004-current-surface-reconciliation.json',d=>d.current_surface_candidates[3].mapping_eligibility='ORACLE_REQUIRED',/adjacent|hash|schema/],
['schema openness','ef-hyd-004-current-surface-reconciliation.schema.json',d=>d.additionalProperties=true,/open object|schema package/],
['converted PPTX false mapping','ef-hyd-004-current-surface-reconciliation.json',d=>d.current_surface_candidates[2].mapping_eligibility='ORACLE_REQUIRED',/converted PPTX|hash|schema/],
['flask false mapping','ef-hyd-004-current-surface-reconciliation.json',d=>d.current_surface_candidates[4].mapping_eligibility='ORACLE_REQUIRED',/adjacent|hash|schema/],
['parent PowerPoint promotion','ef-hyd-004-current-surface-reconciliation.json',d=>d.frozen_parent.powerpoint_applicability='APPLICABLE',/PowerPoint|hash|schema/],
['nested case drop','ef-hyd-004-current-surface-reconciliation.json',d=>d.proposed_nested_cases.pop(),/nested partition|hash|schema/],
['nested credit','baseline-renewal-source-index.json',d=>d.rows['EF-HYD-004'].accepted_record.nested_cases[0].credit_allowed=true,/nested partition/],
['metric inflation','baseline-renewal-ledger.json',d=>d.metrics.oracle_provenance.numerator=104,/metric/],
])test('отклоняет '+name,()=>{const r=fixture();mutate(r,file,cb);const x=run(r);assert.notEqual(x.status,0);assert.match(x.stderr+x.stdout,re);fs.rmSync(r,{recursive:true,force:true})});
