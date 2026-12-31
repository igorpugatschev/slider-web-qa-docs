import test from'node:test';import assert from'node:assert/strict';import{cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync}from'node:fs';import{tmpdir}from'node:os';import{resolve}from'node:path';import{validateDurable}from'../ef-shape-font-persistence-001-test-design-reconciliation.mjs';
const root=resolve(import.meta.dirname,'../..'),A='docs/knowledge/ef-shape-font-persistence-001-test-design-reconciliation.json',S='docs/knowledge/ef-shape-font-persistence-001-test-design-reconciliation.schema.json',canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v,pretty=v=>JSON.stringify(canon(v),null,2)+'\n';
function mutate(change,needle){const t=mkdtempSync(resolve(tmpdir(),'font-persistence-design-durable-'));try{cpSync(root,t,{recursive:true});const ap=resolve(t,A),sp=resolve(t,S),a=JSON.parse(readFileSync(ap)),s=JSON.parse(readFileSync(sp));change(a);s.const=a;writeFileSync(ap,pretty(a));writeFileSync(sp,pretty(s));const e=validateDurable(t);assert.ok(e.some(x=>x.includes(needle)),e.join(','));}finally{rmSync(t,{recursive:true,force:true})}}
test('принимает durable test design',()=>assert.deepEqual(validateDurable(root),[]));
test('отклоняет потерю кейса',()=>mutate(a=>a.cases.pop(),'semantic'));
test('отклоняет повтор case id',()=>mutate(a=>a.cases[1].id='U01','semantic'));
test('отклоняет неверный слой',()=>mutate(a=>a.cases[3].primary_layer='ui','semantic'));
test('отклоняет credit',()=>mutate(a=>a.cases[0].credit=true,'semantic'));
test('отклоняет runtime',()=>mutate(a=>a.scope.runtime=true,'semantic'));
test('отклоняет Product verdict',()=>mutate(a=>a.scope.product_verdict='PASS','semantic'));
test('отклоняет потерю rule owner',()=>mutate(a=>a.cases[0].primary.rules=[],'semantic'));
test('отклоняет подмену semantic owner',()=>mutate(a=>a.semantic_owner_contract[0].case_id='C01','semantic'));
test('отклоняет потерю pairwise row',()=>mutate(a=>a.pairwise.rows.pop(),'semantic'));
test('отклоняет выдуманный retry',()=>mutate(a=>a.cases.find(x=>x.id==='C03').blocker=null,'semantic'));
test('отклоняет default cache',()=>mutate(a=>a.cases.find(x=>x.id==='C05').oracle=['IDB is default'],'semantic'));
test('отклоняет PPT inheritance',()=>mutate(a=>a.cases.find(x=>x.id==='E2E-PPT').primary.chain=['PC08'],'semantic'));
test('отклоняет API runtime overclaim',()=>mutate(a=>a.api_feasibility.runtime_executed=true,'semantic'));
test('отклоняет открытую schema',()=>{const t=mkdtempSync(resolve(tmpdir(),'font-persistence-design-schema-'));try{cpSync(root,t,{recursive:true});const p=resolve(t,S),s=JSON.parse(readFileSync(p));delete s.const;writeFileSync(p,pretty(s));assert.ok(validateDurable(t).some(x=>x.includes('schema:closure')))}finally{rmSync(t,{recursive:true,force:true})}});
test('отклоняет неканонические bytes',()=>{const t=mkdtempSync(resolve(tmpdir(),'font-persistence-design-bytes-'));try{cpSync(root,t,{recursive:true});const p=resolve(t,A);writeFileSync(p,readFileSync(p,'utf8')+' ');assert.ok(validateDurable(t).includes('artifact:canonical bytes drift'))}finally{rmSync(t,{recursive:true,force:true})}});
