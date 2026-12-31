const assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process'),test=require('node:test');
const ROOT=path.resolve(__dirname,'../..'),FILES=['baseline-renewal-ledger.json','baseline-renewal-source-index.json','ef-hyd-005-current-surface-reconciliation.json','ef-hyd-005-current-surface-reconciliation.schema.json'];
function fixture(){const r=fs.mkdtempSync(path.join(os.tmpdir(),'hyd005-')),k=path.join(r,'docs/knowledge');fs.mkdirSync(k,{recursive:true});for(const f of FILES)fs.copyFileSync(path.join(ROOT,'docs/knowledge',f),path.join(k,f));return r}function run(r=ROOT){return spawnSync(process.execPath,[path.join(ROOT,'scripts/ef-hyd-005-current-surface-reconciliation.mjs'),r],{encoding:'utf8'})}function mutate(r,f,cb,pretty=true){const p=path.join(r,'docs/knowledge',f),v=JSON.parse(fs.readFileSync(p));cb(v);fs.writeFileSync(p,JSON.stringify(v,null,pretty?2:0)+(pretty?'\n':''))}
test('принимает EF-HYD-005 durable reconciliation',()=>assert.equal(run().status,0));
for(const [name,file,cb,re,pretty] of [
['candidate drop','ef-hyd-005-current-surface-reconciliation.json',d=>d.candidate_selection.candidates.pop(),/candidate|hash|const/,true],
['candidate swap','ef-hyd-005-current-surface-reconciliation.json',d=>d.candidate_selection.candidates.reverse(),/candidate|hash|const/,true],
['default candidate','ef-hyd-005-current-surface-reconciliation.json',d=>d.candidate_selection.default_candidate=d.candidate_selection.candidates[0].id,/default|hash|const/,true],
['parent promotion','baseline-renewal-source-index.json',d=>d.rows['EF-HYD-005'].accepted_record.provenance.oracle.status='ORACLE_REQUIRED',/parent oracle/,true],
['nested credit','baseline-renewal-source-index.json',d=>d.rows['EF-HYD-005'].accepted_record.nested_cases[0].credit_allowed=true,/nested|relational/,true],
['image repair mapping','ef-hyd-005-current-surface-reconciliation.json',d=>d.candidate_selection.candidates[3].mapping_eligibility='ORACLE_REQUIRED',/image repair|hash|const/,true],
['source equivalence','ef-hyd-005-current-surface-reconciliation.json',d=>d.authority.source_equivalence=true,/authority|hash|const/,true],
['runtime execution','ef-hyd-005-current-surface-reconciliation.json',d=>d.authority.runtime_executed=true,/authority|hash|const/,true],
['product credit','ef-hyd-005-current-surface-reconciliation.json',d=>d.authority.product.credit=1,/authority|hash|const/,true],
['diagram inflation','ef-hyd-005-current-surface-reconciliation.json',d=>d.diagram_gate.unclassified_transitions=1,/diagram|hash|const/,true],
['metric inflation','baseline-renewal-ledger.json',d=>d.metrics.oracle_provenance.numerator=104,/metric/,true],
['backlink drift','baseline-renewal-ledger.json',d=>d.provenance.ef_hyd_005_current_surface_reconciliation.receipt_set_sha256='0'.repeat(64),/relational|package/,true],
['schema openness','ef-hyd-005-current-surface-reconciliation.schema.json',d=>d.additionalProperties=true,/open|schema package/,true],
['noncanonical bytes','ef-hyd-005-current-surface-reconciliation.json',d=>{},/canonical/,false],
])test('отклоняет '+name,()=>{const r=fixture();mutate(r,file,cb,pretty);const x=run(r);assert.notEqual(x.status,0);assert.match(x.stderr+x.stdout,re);fs.rmSync(r,{recursive:true,force:true})});
