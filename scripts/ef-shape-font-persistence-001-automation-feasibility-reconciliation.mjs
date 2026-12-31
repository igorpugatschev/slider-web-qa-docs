import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const canonicalValue = value => {
  if (Array.isArray(value)) return value.map(canonicalValue)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonicalValue(value[key])]))
  return value
}
const canonical = value => JSON.stringify(canonicalValue(value), null, 2) + '\n'
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const same = (a,b) => canonical(a) === canonical(b)
const fail = message => { throw new Error(message) }
const requireValue = (condition, message) => { if (!condition) fail(message) }

const schemaFor = value => {
  if (value === null) return { type: 'null', const: null }
  if (Array.isArray(value)) return value.length === 0
    ? { type: 'array', items: false, minItems: 0, maxItems: 0 }
    : { type: 'array', prefixItems: value.map(schemaFor), items: false, minItems: value.length, maxItems: value.length }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort()
    return { type: 'object', properties: Object.fromEntries(keys.map(key => [key, schemaFor(value[key])])), required: keys, additionalProperties: false }
  }
  return { type: typeof value === 'number' ? (Number.isInteger(value) ? 'integer' : 'number') : typeof value, const: value }
}

function validateAgainstSchema(value, schema, at = '$') {
  if (Object.hasOwn(schema, 'const') && !same(value, schema.const)) fail(`${at}:const`)
  if (schema.type === 'object') {
    requireValue(value && typeof value === 'object' && !Array.isArray(value), `${at}:type-object`)
    const keys = Object.keys(value).sort()
    requireValue(same(keys, [...schema.required].sort()), `${at}:required`)
    requireValue(schema.additionalProperties === false, `${at}:open-object`)
    requireValue(same(Object.keys(schema.properties).sort(), keys), `${at}:properties`)
    for (const key of keys) validateAgainstSchema(value[key], schema.properties[key], `${at}.${key}`)
  } else if (schema.type === 'array') {
    requireValue(Array.isArray(value), `${at}:type-array`)
    requireValue(schema.items === false && value.length === schema.minItems && value.length === schema.maxItems, `${at}:array-closure`)
    if (value.length === 0) requireValue(!Object.hasOwn(schema,'prefixItems'), `${at}:empty-prefix-items`)
    else {
      requireValue(schema.prefixItems.length === value.length, `${at}:prefix-items`)
      value.forEach((item,index) => validateAgainstSchema(item, schema.prefixItems[index], `${at}[${index}]`))
    }
  } else if (schema.type === 'string') requireValue(typeof value === 'string', `${at}:type-string`)
  else if (schema.type === 'boolean') requireValue(typeof value === 'boolean', `${at}:type-boolean`)
  else if (schema.type === 'integer') requireValue(Number.isInteger(value), `${at}:type-integer`)
  else if (schema.type === 'number') requireValue(typeof value === 'number', `${at}:type-number`)
  else if (schema.type === 'null') requireValue(value === null, `${at}:type-null`)
}

const caseIds = ['U01','C01','C02','A01','A02','A03','A04','C03','C04','C05','C06','UI01','E01','E2E-PPT']
const classifications = {
  U01:'READ_ONLY_PRODUCT_TEST_SEAM', C01:'BLOCKED_UNKNOWN_TRIGGER', C02:'READ_ONLY_PRODUCT_COMPONENT_SEAM',
  A01:'IMPLEMENTABLE_WRITABLE_API', A02:'BLOCKED_NO_TRANSACTIONAL_MYSQL_SEAM', A03:'BLOCKED_NO_MONGO_FAULT_INJECTION', A04:'IMPLEMENTABLE_WRITABLE_API',
  C03:'BLOCKED_UNKNOWN_RETRY_POLICY', C04:'BLOCKED_UNKNOWN_CACHE_FRESHNESS', C05:'BLOCKED_UNKNOWN_INVALIDATION_FALLBACK', C06:'BLOCKED_NO_SELECTABLE_HYDRATION_SOURCE_SEAM',
  UI01:'RELEVANT_NONCOMPLIANT_NO_CREDIT', E01:'RELEVANT_NONCOMPLIANT_AND_BLOCKED', 'E2E-PPT':'BLOCKED_SEPARATE_ORACLE',
}
const ownerTargets = {
  U01:['BRANCH:B01','BRANCH:B02','CHAIN_STEP:PC01','RULE:R01','STATE:S01','STATE:S02'],
  C01:['BRANCH:B03','RISK:RK01','RULE:R02','STATE:S03'],
  C02:['BRANCH:B04','BRANCH:B05','CHAIN_STEP:PC02','RISK:RK02','RULE:R03','RULE:R04','STATE:S04'],
  A01:['BRANCH:B06','BRANCH:B07','RULE:R05','STATE:S05'],
  A02:['BRANCH:B08','CHAIN_STEP:PC03','CHAIN_STEP:PC04','RISK:RK03','RULE:R06','STATE:S06'],
  A03:['BRANCH:B09','RISK:RK04','RULE:R07'],
  A04:['BRANCH:B10','CHAIN_STEP:PC05','RULE:R08','STATE:S07'],
  C03:['BRANCH:B13','BRANCH:B14','RISK:RK08','RULE:R11','STATE:S11','STATE:S12'],
  C04:['BRANCH:B15','CHAIN_STEP:PC06','RISK:RK09','RULE:R12','STATE:S13','STATE:S14','STATE:S15'],
  C05:['BRANCH:B16','BRANCH:B17','RISK:RK10','RULE:R13','STATE:S08'],
  C06:['BRANCH:B11','BRANCH:B12','CHAIN_STEP:PC07','RISK:RK05','RULE:R09','STATE:S09'],
  UI01:[],
  E01:['CHAIN_STEP:PC08','RISK:RK06','RISK:RK07','RULE:R10','STATE:S10'],
  'E2E-PPT':[],
}
const expectedNode = 'tests/ui/test_editor_selection_font_curve.py::test_font_family_applies_to_shape_text_and_persists'

function validateSemantics(a) {
  requireValue(a.artifact_kind === 'IGNORED_IMMUTABLE_AUTOMATION_MAPPING_FEASIBILITY', 'artifact-kind')
  requireValue(a.behavior_id === 'EF-SHAPE-FONT-PERSISTENCE-001' && a.status === 'READY_FOR_INDEPENDENT_REVIEW', 'identity')
  requireValue(a.accepted_design.sha256 === '3a32ef9f7190f2b9ba237356a4add0bcdf64c467a1f5dd7a40f88b06b9b8ef89', 'design-hash')
  requireValue(a.accepted_design.semantic_owner_contract_sha256 === '6b101e340d94a1846f6f90827e32ac27350d036411f2dcdb8eac936b3a80eaf9', 'owner-contract-hash')
  requireValue(same(a.accepted_design.case_ids, caseIds), 'accepted-case-order')
  requireValue(same(Object.keys(a.accepted_design.owner_targets_by_case).sort(), [...caseIds].sort()), 'owner-case-set')
  for (const id of caseIds) requireValue(same(a.accepted_design.owner_targets_by_case[id], ownerTargets[id]), `owner-contract:${id}`)
  requireValue(same(a.case_mappings.map(row => row.id), caseIds), 'mapping-case-order')
  const rows = Object.fromEntries(a.case_mappings.map(row => [row.id,row]))
  for (const id of caseIds) {
    const row = rows[id]
    requireValue(row.classification === classifications[id], `classification:${id}`)
    requireValue(same(row.owner_targets, ownerTargets[id]), `owner-link:${id}`)
    requireValue(row.credit === false && row.runtime === 'NOT_RUN' && row.product_verdict === 'NOT_ISSUED', `no-credit-runtime-product:${id}`)
    requireValue(typeof row.cleanup === 'string' && row.cleanup.length > 0, `cleanup:${id}`)
    requireValue(typeof row.oracle === 'string' && row.oracle.length > 0, `oracle:${id}`)
    for (const seam of row.product_seams) {
      if (['slider-web-editor','flask-slider-webeditor'].includes(seam.repo)) requireValue(seam.access === 'READ_ONLY', `write-boundary:${id}`)
    }
  }
  requireValue(same(rows.A01.writable_targets.map(x=>x.node), ['test_rest_presentation_set_validation_pairwise']), 'A01-target')
  requireValue(same(rows.A04.writable_targets.map(x=>x.node), ['test_rest_presentation_get_after_successful_set']), 'A04-target')
  for (const id of caseIds.filter(id => !['A01','A04'].includes(id))) requireValue(rows[id].writable_targets.length === 0, `invented-writable:${id}`)
  requireValue(rows.A02.blockers.includes('NO_TRANSACTIONAL_MYSQL_FIXTURE_FOR_MUTATION'), 'mysql-blocker')
  requireValue(rows.A03.blockers.includes('NO_MONGO_FAULT_INJECTION_SEAM'), 'mongo-blocker')
  requireValue(rows.C03.blockers.includes('UNKNOWN_RETRY_POLICY'), 'retry-blocker')
  requireValue(rows.C04.blockers.includes('UNKNOWN_CACHE_FRESHNESS_ALGORITHM'), 'freshness-blocker')
  requireValue(rows.C05.blockers.includes('UNKNOWN_INVALIDATION_POLICY'), 'invalidation-blocker')
  requireValue(rows.C06.blockers.includes('NO_SOURCE_IDENTITY_TELEMETRY'), 'hydration-blocker')
  requireValue(rows['E2E-PPT'].blockers.includes('ORACLE_REQUIRED'), 'ppt-oracle')
  requireValue(same(rows.UI01.existing_nodes.map(x=>x.node), [expectedNode]) && rows.UI01.existing_nodes[0].relation === 'RELEVANT_NONCOMPLIANT_NO_CREDIT', 'UI01-existing-node')
  requireValue(same(rows.E01.existing_nodes.map(x=>x.node), [expectedNode]) && rows.E01.existing_nodes[0].relation === 'RELEVANT_NONCOMPLIANT_NO_CREDIT', 'E01-existing-node')
  requireValue(a.existing_coverage.exact_automated_nodes.length === 0 && same(a.existing_coverage.relevant_noncompliant_nodes,[expectedNode]) && a.existing_coverage.automation_credit === false, 'existing-coverage')
  requireValue(same(a.recommended_wave.cases,['A01','A04']) && a.recommended_wave.target_file === 'tests/test_editor_shape_font_persistence.py', 'recommended-wave')
  requireValue(a.recommended_wave.implementation_performed === false && a.recommended_wave.runtime_executed === false && a.recommended_wave.credit === false, 'recommended-no-credit')
  requireValue(a.framework.venv.status === 'PASS' && a.framework.venv.version === '3.12.10', 'venv')
  requireValue(a.framework.http.transport === 'HTTPX' && a.framework.auth.fixture === 'auth_token' && a.framework.auth.model === 'models.auth.AuthSuccessResponse', 'http-auth-contract')
  requireValue(a.framework.endpoint.method === 'POST' && a.framework.endpoint.path === '/api/rest_presentation' && same(a.framework.endpoint.modes,['set','get']), 'endpoint-contract')
  requireValue(a.framework.cleanup.limitation === 'SOFT_DELETE_RESIDUE_IN_TRASH', 'cleanup-honesty')
  requireValue(a.framework.collection.status === 'NOT_RUN_BY_SCOPE', 'collection-not-run')
  requireValue(a.basis.direct_exact_reads.max_per_repo === 3 && Object.entries(a.basis.direct_exact_reads).filter(([k])=>!['max_per_repo'].includes(k)).every(([,v])=>v<=3), 'direct-read-budget')
  for (const rec of a.basis.socraticode_receipts) {
    const {receipt_sha256,...payload}=rec
    requireValue(receipt_sha256 === sha(canonical(payload)), `receipt-hash:${rec.id}`)
  }
  requireValue(a.basis.fallback.used === false && a.basis.context7.decision === 'SKIP', 'context-decisions')
  const locator = a.ui_locator_policy
  requireValue(same(locator.allowed,['EXACT_TITLE','VISIBLE_TEXT','UNIQUENESS_COUNT_ONE','CLICK_TRIAL_TRUE']), 'locator-allowed')
  requireValue(same(locator.forbidden,['FIRST','LAST','NTH','FORCE','CSS_CLASS','DOM_BYPASS']), 'locator-forbidden')
  requireValue(locator.historical_inventory_isolation.may_populate_proposal === false, 'historical-isolation')
  for (const selector of locator.selectors) {
    requireValue(selector.uniqueness_required === true && selector.expected_count === 1, 'locator-uniqueness')
    requireValue(selector.action.channel === 'PLAYWRIGHT_SEMANTIC_LOCATOR' && selector.action.click_trial === true && selector.action.force === false, 'locator-action')
    requireValue(selector.css_selector === false && selector.dom_evaluation === false && selector.positional_index === false, 'locator-technique')
  }
  requireValue(same(locator.missing,['SETTINGS_ENTRY_SEMANTIC_LOCATOR','RUNTIME_UNIQUENESS_PROOF']), 'locator-blockers')
  requireValue(a.blocked_boundaries.explicit_save_trigger === 'UNKNOWN_NOT_INFERRED', 'trigger-unknown')
  requireValue(a.blocked_boundaries.retry_policy_and_attempts === 'UNKNOWN_NOT_INFERRED', 'retry-unknown')
  requireValue(a.blocked_boundaries.cache_freshness === 'UNKNOWN_NOT_INFERRED', 'cache-unknown')
  requireValue(a.blocked_boundaries.cache_invalidation_fallback === 'UNKNOWN_NOT_INFERRED', 'fallback-unknown')
  requireValue(a.blocked_boundaries.hydration_source_identity === 'UNKNOWN_NOT_INFERRED', 'hydration-unknown')
  requireValue(a.blocked_boundaries.powerpoint === 'ORACLE_REQUIRED_BACKLOG', 'ppt-blocked')
  requireValue(same(a.scope,{implementation:false,live:false,runtime:false,index_mutation:false,tracked_edits:false,product_edits:false,credit:false,product_verdict:'NOT_ISSUED'}), 'scope')
  requireValue(a.frozen_metrics.oracle.current===103 && a.frozen_metrics.oracle.delta===0 && a.frozen_metrics.automation.current===3 && a.frozen_metrics.automation.delta===0 && a.frozen_metrics.runtime.current===5 && a.frozen_metrics.runtime.delta===0 && a.frozen_metrics.product.current===0 && a.frozen_metrics.product.delta===0 && a.frozen_metrics.product.verdict==='NOT_ISSUED','metrics')
}

const expectedNames = ['adversarial-cases.json','artifact.json','build.mjs','manifest.json','schema.json','validate.mjs']
function readCanonicalJson(root,name) {
  const bytes=fs.readFileSync(path.join(root,name))
  const value=JSON.parse(bytes)
  requireValue(bytes.toString()===canonical(value), `${name}:canonical`)
  return {bytes,value}
}

export function validatePackage(root) {
  requireValue(same(fs.readdirSync(root).sort(), expectedNames), 'file-set')
  const artifact=readCanonicalJson(root,'artifact.json')
  const schema=readCanonicalJson(root,'schema.json')
  const adversarials=readCanonicalJson(root,'adversarial-cases.json')
  const manifest=readCanonicalJson(root,'manifest.json')
  requireValue(adversarials.value.length>=32 && adversarials.value.every(x=>x.expected==='REJECT'), 'adversarial-plan')
  const expectedSchema={$schema:'https://json-schema.org/draft/2020-12/schema',title:'EF-SHAPE-FONT-PERSISTENCE-001 automation feasibility exact closed schema',...schemaFor(artifact.value)}
  requireValue(same(schema.value,expectedSchema),'schema-derived-exact')
  validateAgainstSchema(artifact.value,schema.value)
  const manifestNames=['adversarial-cases.json','artifact.json','build.mjs','schema.json','validate.mjs']
  requireValue(same(Object.keys(manifest.value.files).sort(),manifestNames),'manifest-file-set')
  for (const name of manifestNames) requireValue(manifest.value.files[name]===sha(fs.readFileSync(path.join(root,name))),`manifest-hash:${name}`)
  requireValue(manifest.value.artifact_sha256===manifest.value.files['artifact.json'],'artifact-backlink')
  requireValue(manifest.value.schema_sha256===manifest.value.files['schema.json'],'schema-backlink')
  requireValue(manifest.value.adversarials_sha256===manifest.value.files['adversarial-cases.json'],'adversarial-backlink')
  requireValue(manifest.value.validator_sha256===manifest.value.files['validate.mjs'],'validator-backlink')
  requireValue(manifest.value.builder_sha256===manifest.value.files['build.mjs'],'builder-backlink')
  requireValue(manifest.value.package_sha256===sha(canonical(manifest.value.files)),'package-hash')
  validateSemantics(artifact.value)
  return {artifact:artifact.value,adversarials:adversarials.value,manifest:manifest.value}
}

function resolveParent(root, dotted) {
  const parts=dotted.split('.')
  const final=parts.pop()
  let current=root
  for (const part of parts) {
    if (Array.isArray(current) && !/^\d+$/.test(part)) current=current.find(row=>row.id===part)
    else current=current[part]
    if (current===undefined) fail(`mutation-path:${dotted}`)
  }
  return {current,final}
}
function mutateArtifact(artifact, row) {
  const {current,final}=resolveParent(artifact,row.target)
  if (row.kind==='set') current[final]=row.value
  else if (row.kind==='delete') delete current[final]
  else if (row.kind==='push') current[final].push(row.value)
  else fail(`mutation-kind:${row.kind}`)
}
function writeJson(root,name,value){fs.writeFileSync(path.join(root,name),canonical(value))}
function refreshManifest(root) {
  const names=['adversarial-cases.json','artifact.json','build.mjs','schema.json','validate.mjs']
  const files=Object.fromEntries(names.sort().map(name=>[name,sha(fs.readFileSync(path.join(root,name)))]))
  writeJson(root,'manifest.json',{artifact_sha256:files['artifact.json'],schema_sha256:files['schema.json'],adversarials_sha256:files['adversarial-cases.json'],validator_sha256:files['validate.mjs'],builder_sha256:files['build.mjs'],files,package_sha256:sha(canonical(files))})
}
function applyAdversarial(root,row) {
  if (['set','delete','push'].includes(row.kind)) {
    const artifact=JSON.parse(fs.readFileSync(path.join(root,'artifact.json')))
    mutateArtifact(artifact,row)
    writeJson(root,'artifact.json',artifact)
    writeJson(root,'schema.json',{$schema:'https://json-schema.org/draft/2020-12/schema',title:'EF-SHAPE-FONT-PERSISTENCE-001 automation feasibility exact closed schema',...schemaFor(artifact)})
    refreshManifest(root)
  } else if (row.kind==='raw-append-space') fs.appendFileSync(path.join(root,row.target),' ')
  else if (row.kind==='manifest-hash-drift') {
    const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')))
    manifest.files[row.target]='0'.repeat(64)
    writeJson(root,'manifest.json',manifest)
  } else if (row.kind==='package-hash-drift') {
    const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')))
    manifest.package_sha256='0'.repeat(64)
    writeJson(root,'manifest.json',manifest)
  } else if (row.kind==='unexpected-file') fs.writeFileSync(path.join(root,row.target),row.value)
  else fail(`unknown-adversarial:${row.kind}`)
}

function runAdversarials(root,rows) {
  let passed=0
  for (const row of rows) {
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ef-shape-font-persistence-feas-adv-'))
    fs.cpSync(root,temp,{recursive:true})
    applyAdversarial(temp,row)
    let rejected=false
    try { validatePackage(temp) } catch { rejected=true }
    fs.rmSync(temp,{recursive:true,force:true})
    requireValue(rejected,`${row.id}:not-rejected`)
    passed++
  }
  return passed
}

function runRealRelocation(root) {
  const parent=fs.mkdtempSync(path.join(os.tmpdir(),'ef-shape-font-persistence-feas-reloc-'))
  const relocated=path.join(parent,'package')
  fs.cpSync(root,relocated,{recursive:true})
  const child=spawnSync(process.execPath,[path.join(relocated,'validate.mjs'),'--no-adversarial'],{encoding:'utf8'})
  fs.rmSync(parent,{recursive:true,force:true})
  requireValue(child.status===0,`relocation-exit:${child.status}:${child.stderr}`)
  requireValue(child.stderr==='',`relocation-stderr:${child.stderr}`)
  requireValue(child.stdout.trim()==='PASS EF-SHAPE-FONT-PERSISTENCE-001 AUTOMATION_FEASIBILITY ADV=SKIP RELOCATION=CHILD',`relocation-output:${child.stdout}`)
}

const self=fs.realpathSync(fileURLToPath(import.meta.url))

const here=path.dirname(fileURLToPath(import.meta.url)),A="docs/knowledge/ef-shape-font-persistence-001-automation-feasibility-reconciliation.json",S="docs/knowledge/ef-shape-font-persistence-001-automation-feasibility-reconciliation.schema.json",SOURCE="docs/knowledge/baseline-renewal-source-index.json",LEDGER="docs/knowledge/baseline-renewal-ledger.json",expected={
  "adversarial_count": 45,
  "adversarials_package_sha256": "66b326f80d337986c4484ecef3827e7907715f76fd143f8a6ba3ec8335c45253",
  "artifact": "docs/knowledge/ef-shape-font-persistence-001-automation-feasibility-reconciliation.json",
  "artifact_sha256": "9b20df3a7136444ad184a57da2f971f1fb0684c5ec2cfdaaccf8e04fc76bda80",
  "automation_credit_delta": 0,
  "builder_package_sha256": "7b87f93a6c732eab959fe86b44e5517cbb771579236adef4d41f6a29074d484f",
  "case_count": 14,
  "case_ids": [
    "U01",
    "C01",
    "C02",
    "A01",
    "A02",
    "A03",
    "A04",
    "C03",
    "C04",
    "C05",
    "C06",
    "UI01",
    "E01",
    "E2E-PPT"
  ],
  "credit_allowed": false,
  "docs_base_sha": "39bb24323f4fea1784fe0731cdd8f8ed97d38002",
  "existing_exact_node_count": 0,
  "existing_relevant_noncompliant_node": "tests/ui/test_editor_selection_font_curve.py::test_font_family_applies_to_shape_text_and_persists",
  "implementation_wave_cases": [
    "A01",
    "A04"
  ],
  "implementation_wave_status": "IMPLEMENTABLE_SOURCE_FEASIBLE_RUNTIME_NOT_RUN",
  "locator_policy_sha256": "5728c018fa7b4f9ff2e2711e32c7879750c410691017f93a7cff7daf360bb9f8",
  "manifest_package_sha256": "e8f09877fa57224824c7a96a48fadb8d47f3e228aa270b37c4cf84c9bf7c8ecf",
  "mapping_count": 14,
  "mappings_sha256": "c70d235522f0d2949ce67abd352a3850aa4c9db5d990d52707afda0ffc0f3840",
  "oracle_metric_delta": 0,
  "package_sha256": "f4a67705fc41191abfa9072d8bfb984baa10ab42092877b4fbe9739ba7d8ebb8",
  "product_credit_delta": 0,
  "product_verdict": "NOT_ISSUED",
  "receipt_set_sha256": "9d641a40667d0fbf6315737e5dfd81ca22592ca2a40718b06138126268a61ef4",
  "review_status": "PASS_NO_P0_P1",
  "runtime_credit_delta": 0,
  "runtime_executed": false,
  "schema": "docs/knowledge/ef-shape-font-persistence-001-automation-feasibility-reconciliation.schema.json",
  "schema_sha256": "dceaa88598150bb629a9b1d60c63d8dea25929bcba7aa875c6883a0a44ec76b0",
  "semantic_owner_count": 63,
  "semantic_owner_sha256": "6b101e340d94a1846f6f90827e32ac27350d036411f2dcdb8eac936b3a80eaf9",
  "status": "IMPLEMENTABLE_SOURCE_FEASIBLE_RUNTIME_NOT_RUN",
  "validator_package_sha256": "dfcad91209716848b58c1af1f51b9f35f2a093674f15c5c82a76de8f7062e1af",
  "wave_sha256": "edef9e6609c756209bf324eabc6cf24358d529ee15046b09d9401f18a6cddda6"
};
const raw=(r,p)=>fs.readFileSync(path.join(r,p),'utf8'),load=(r,p)=>JSON.parse(raw(r,p)),hash=(r,p)=>sha(fs.readFileSync(path.join(r,p)));
export function validateDurable(root=path.resolve(here,'..')){const e=[],a=load(root,A),s=load(root,S),src=load(root,SOURCE),led=load(root,LEDGER);if(raw(root,A)!==canonical(a))e.push('artifact:canonical bytes drift');if(raw(root,S)!==canonical(s))e.push('schema:canonical bytes drift');if(hash(root,A)!==expected.artifact_sha256)e.push('artifact:hash');if(hash(root,S)!==expected.schema_sha256)e.push('schema:hash');try{validateAgainstSchema(a,s);validateSemantics(a)}catch(x){e.push('semantic:'+x.message)}const sr=src.rows?.['EF-SHAPE-FONT-PERSISTENCE-001']?.accepted_record,lr=led.behaviors?.find(x=>x.behavior_id==='EF-SHAPE-FONT-PERSISTENCE-001');if(!same(sr?.automation_feasibility_reconciliation,expected))e.push('source:binding');if(!same(lr?.automation_feasibility_reconciliation,expected))e.push('ledger:binding');if(!same(src.provenance?.ef_shape_font_persistence_001_automation_feasibility_reconciliation,expected))e.push('source:provenance');if(!same(led.provenance?.ef_shape_font_persistence_001_automation_feasibility_reconciliation,expected))e.push('ledger:provenance');const sh=hash(root,SOURCE);if(lr?.basis?.sha256!==sh||lr?.scenario?.oracle?.basis?.sha256!==sh||lr?.linkage?.basis?.sha256!==sh)e.push('ledger:source-backlink');const td=sr?.test_design_reconciliation;if(td?.artifact_sha256!=='3a32ef9f7190f2b9ba237356a4add0bcdf64c467a1f5dd7a40f88b06b9b8ef89'||td?.semantic_owner_count!==63||td?.credit_allowed!==false||td?.runtime_executed!==false)e.push('source:test-design-backlink');return e}
if(process.argv[1]&&fs.realpathSync(process.argv[1])===fs.realpathSync(fileURLToPath(import.meta.url))){const e=validateDurable(process.argv[2]||path.resolve(here,'..'));if(e.length){console.error(e.join('\n'));process.exit(1)}console.log('EF-SHAPE-FONT-PERSISTENCE-001 AUTOMATION FEASIBILITY DURABLE: PASS')}
