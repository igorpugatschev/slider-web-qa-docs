import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const canonical = value => Array.isArray(value)
  ? value.map(canonical)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
    : value;
const pretty = value => `${JSON.stringify(canonical(value), null, 2)}\n`;
const load = (root, name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const raw = (root, name) => readFileSync(resolve(root, name), 'utf8');
const hash = (root, name) => createHash('sha256').update(readFileSync(resolve(root, name))).digest('hex');
const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const setAt = (value, path, replacement) => {
  let cursor = value;
  for (const key of path.slice(0, -1)) cursor = cursor[key];
  cursor[path.at(-1)] = replacement;
};
const clone = value => JSON.parse(JSON.stringify(value));

const exactNodeSchema = value => {
  if (Array.isArray(value)) {
    const schema = { type: 'array', minItems: value.length, maxItems: value.length, items: false };
    if (value.length) schema.prefixItems = value.map(exactNodeSchema);
    return schema;
  }
  if (value && typeof value === 'object') {
    const names = Object.keys(value).sort();
    return {
      type: 'object',
      additionalProperties: false,
      required: names,
      properties: Object.fromEntries(names.map(name => [name, exactNodeSchema(value[name])])),
    };
  }
  return { const: value };
};
const buildArtifactSchema = artifact => ({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'EF-HYD-004 immutable current-surface arbitration',
  description: 'Recursively closed exact schema generated from the immutable artifact.',
  ...exactNodeSchema(artifact),
});

const validateBySchema = (value, schema, label = '$') => {
  const errors = [];
  if (Object.hasOwn(schema || {}, 'const') && !same(value, schema.const)) errors.push(`schema:${label}: const mismatch`);
  if (schema?.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [`schema:${label}: expected object`];
    const properties = schema.properties || {};
    for (const name of schema.required || []) if (!Object.hasOwn(value, name)) errors.push(`schema:${label}: missing ${name}`);
    if (schema.additionalProperties === false) for (const name of Object.keys(value)) if (!Object.hasOwn(properties, name)) errors.push(`schema:${label}: unexpected ${name}`);
    for (const [name, child] of Object.entries(properties)) if (Object.hasOwn(value, name)) errors.push(...validateBySchema(value[name], child, `${label}.${name}`));
  } else if (schema?.type === 'array') {
    if (!Array.isArray(value)) return [`schema:${label}: expected array`];
    if (Number.isInteger(schema.minItems) && value.length < schema.minItems) errors.push(`schema:${label}: minItems`);
    if (Number.isInteger(schema.maxItems) && value.length > schema.maxItems) errors.push(`schema:${label}: maxItems`);
    for (let index = 0; index < (schema.prefixItems || []).length && index < value.length; index += 1) errors.push(...validateBySchema(value[index], schema.prefixItems[index], `${label}[${index}]`));
    if (schema.items === false && value.length > (schema.prefixItems || []).length) errors.push(`schema:${label}: additional item`);
  }
  return errors;
};

const validateClosedSchema = (schema, label = '$', root = true) => {
  const errors = [];
  if (root && schema?.$schema !== 'https://json-schema.org/draft/2020-12/schema') errors.push('schema:$: dialect drift');
  if (schema?.type === 'object') {
    const properties = schema.properties;
    if (schema.additionalProperties !== false) errors.push(`schema:${label}: open object`);
    if (!properties || typeof properties !== 'object' || Array.isArray(properties)) return [...errors, `schema:${label}: properties missing`];
    if (!same((schema.required || []).slice().sort(), Object.keys(properties).sort())) errors.push(`schema:${label}: required/properties mismatch`);
    for (const [name, child] of Object.entries(properties)) errors.push(...validateClosedSchema(child, `${label}.${name}`, false));
  } else if (schema?.type === 'array') {
    const prefixItems = schema.prefixItems || [];
    if ((schema.prefixItems !== undefined && !Array.isArray(schema.prefixItems)) || schema.items !== false) errors.push(`schema:${label}: array is not prefix-closed`);
    if (schema.minItems !== schema.maxItems || schema.minItems !== prefixItems.length) errors.push(`schema:${label}: array length schema drift`);
    if (prefixItems.length === 0 && Object.hasOwn(schema, 'prefixItems')) errors.push(`schema:${label}: empty prefixItems is invalid Draft 2020-12`);
    for (let index = 0; index < prefixItems.length; index += 1) errors.push(...validateClosedSchema(prefixItems[index], `${label}[${index}]`, false));
  } else if (!Object.hasOwn(schema || {}, 'const')) errors.push(`schema:${label}: primitive const missing`);
  return errors;
};

const canonicalByteErrors = (name, text, parsed) => text === pretty(parsed) ? [] : [`${name}: canonical pretty bytes drift`];

const shapeErrors = (value, template, label = 'artifact') => {
  const errors = [];
  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length !== template.length) return [`shape:${label}: array length/type drift`];
    for (let index = 0; index < template.length; index += 1) errors.push(...shapeErrors(value[index], template[index], `${label}[${index}]`));
    return errors;
  }
  if (template && typeof template === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [`shape:${label}: object type drift`];
    if (!same(Object.keys(value).sort(), Object.keys(template).sort())) errors.push(`shape:${label}: closed keys drift`);
    for (const key of Object.keys(template)) if (Object.hasOwn(value, key)) errors.push(...shapeErrors(value[key], template[key], `${label}.${key}`));
  }
  return errors;
};

export function validateArtifact(a, schema, shapeTemplate = a) {
  const errors = shapeErrors(a, shapeTemplate);
  const fail = (condition, message) => { if (condition) errors.push(message); };
  errors.push(...validateClosedSchema(schema));
  errors.push(...validateBySchema(a, schema));
  fail(a.schema_version !== 'ef-hyd-004-current-surface-arbitration-v1', 'schema version drift');
  fail(a.artifact_kind !== 'immutable-current-cycle-source-surface-arbitration', 'artifact kind drift');
  fail(a.behavior_id !== 'EF-HYD-004' || a.risk !== 'P0', 'behavior/risk drift');
  fail(a.review_status !== 'READY_FOR_INDEPENDENT_REVIEW', 'review status drift');
  fail(a.frozen_parent?.case_id !== 'B7-CASE-EF-HYD-004-01-TESTABILITY', 'frozen case drift');
  fail(a.frozen_parent?.product_oracle_status !== 'UNKNOWN', 'parent oracle promotion');
  fail(a.frozen_parent?.source_action !== 'UNKNOWN' || a.frozen_parent?.from_state !== 'UNKNOWN_FROM' || a.frozen_parent?.to_state !== 'UNKNOWN_TO', 'parent transition inferred');
  fail(a.frozen_parent?.credit_allowed !== false || a.frozen_parent?.oracle_inheritance_allowed !== false, 'parent credit/inheritance enabled');
  for (const [name, sha] of [['editor', 'f52d09198fdd4144d3efb086554f0119638e927d'], ['flask', 'f7e37f2975d6337e15a4b0d67a4205d2d4400220']]) {
    fail(a.context_gate_v1?.[name]?.branch !== 'stage', `${name} branch drift`);
    fail(a.context_gate_v1?.[name]?.target_sha !== sha || a.context_gate_v1?.[name]?.indexed_source_sha !== sha, `${name} source/index drift`);
    fail(a.context_gate_v1?.[name]?.worktree !== 'CLEAN', `${name} dirty`);
  }
  fail(a.context_gate_v1?.channel !== 'socraticode' || a.context_gate_v1?.fallback_reason !== null, 'context channel drift');
  fail(!Array.isArray(a.context_gate_v1?.socraticode_calls) || a.context_gate_v1.socraticode_calls.length !== 10, 'SocratiCode receipt count drift');
  fail(!Array.isArray(a.context_gate_v1?.exact_verification_paths) || a.context_gate_v1.exact_verification_paths.length > 3, 'exact verification overrun');
  fail(a.context_gate_v1?.direct_product_source_fragments_read !== 0, 'direct source fragment drift');
  fail(a.context_gate_v1?.live_actions !== 0 || a.context_gate_v1?.outcome !== 'SOURCE_READY', 'live action/source outcome drift');
  fail(a.methodology_selection?.query_count !== 1 || a.methodology_selection?.fallback_reason !== 'result-missing' || a.methodology_selection?.product_oracle_created !== false, 'methodology authority drift');
  fail(!same(a.diagram_gate?.flow_ids, ['SM-EDITOR-PRESENTATION-PERSISTENCE', 'SM-EDITOR-TEMPLATE']) || a.diagram_gate?.unclassified_transitions !== 0, 'diagram gate drift');
  fail(!Array.isArray(a.current_surface_candidates) || a.current_surface_candidates.length !== 5, 'surface partition drift');
  fail(a.current_surface_candidates?.[0]?.surface_id !== 'HYD4-SURFACE-PRESENTATION-SLIDES', 'Flask transport drift');
  fail(a.current_surface_candidates?.[1]?.surface_id !== 'HYD4-SURFACE-TEMPLATE-HYDRATE', 'Editor hydration layer drift');
  fail(a.current_surface_candidates?.[2]?.mapping_eligibility !== 'FORBIDDEN_PARENT_POWERPOINT_NOT_APPLICABLE' || a.current_surface_candidates?.[2]?.classification !== 'ADJACENT_NON_EQUIVALENT_NOT_MAPPABLE', 'recovery readback inflation');
  fail(a.current_surface_candidates?.[3]?.mapping_eligibility !== 'FORBIDDEN' || a.current_surface_candidates?.[4]?.mapping_eligibility !== 'FORBIDDEN', 'image repair false mapping');
  fail(a.non_equivalence?.all_candidates_equivalent !== false || a.non_equivalence?.source_equivalence !== false || a.non_equivalence?.default_surface !== null, 'surface equivalence/default inference');
  fail(!Array.isArray(a.non_equivalence?.pairwise_reasons) || a.non_equivalence.pairwise_reasons.length !== 5, 'non-equivalence evidence drift');
  fail(!Array.isArray(a.proposed_nested_cases) || a.proposed_nested_cases.length !== 2, 'nested partition drift');
  for (const item of a.proposed_nested_cases || []) {
    fail(item.product_oracle_status !== 'ORACLE_REQUIRED', `nested oracle drift ${item.case_id}`);
    fail(item.credit_allowed !== false || item.product_verdict_allowed !== false || item.scenario_oracle_inheritance !== false, `nested authority drift ${item.case_id}`);
  }
  fail(a.arbitration?.outcome !== 'NO_DEFAULT_SURFACE_PARENT_REMAINS_UNKNOWN', 'arbitration outcome drift');
  for (const key of ['exact_parent_transition_bound', 'exact_case_mapping_created', 'automation_mapping_created', 'runtime_authorized', 'product_verdict_issued']) fail(a.arbitration?.[key] !== false, `arbitration ${key} enabled`);
  fail(a.adjacent_tests?.exact_frozen_case?.result !== 'RESULT_MISSING', 'exact test mapping inflated');
  fail(Object.values(a.adjacent_tests || {}).some(item => item.mapping_to_ef_hyd_004 !== false), 'adjacent test mapping inferred');
  fail(a.frozen_parent?.powerpoint_applicability !== 'NOT_APPLICABLE', 'parent PowerPoint scope drift');
  for (const key of ['source_observation_is_product_oracle', 'test_is_product_oracle', 'diagram_is_product_oracle', 'methodology_is_product_oracle', 'parent_promotion_allowed', 'nested_to_parent_inheritance_allowed', 'runtime_executed']) fail(a.authority?.[key] !== false, `authority ${key} enabled`);
  fail(a.authority?.product_credit !== 0 || a.authority?.product_verdict !== 'NOT_ISSUED', 'Product authority drift');
  for (const group of ['oracle', 'automation', 'runtime', 'product']) fail(!same(a.metrics?.before?.[group], a.metrics?.after?.[group]), `${group} before/after drift`);
  for (const group of ['oracle', 'automation', 'runtime']) fail(a.metrics?.delta?.[group]?.credited !== 0 || a.metrics?.delta?.[group]?.denominator !== 0, `${group} delta drift`);
  fail(a.metrics?.delta?.product?.credited !== 0 || a.metrics?.delta?.product?.verdict !== 'NOT_ISSUED', 'product delta drift');
  fail(a.metrics?.after?.oracle?.credited !== 103 || a.metrics?.after?.automation?.credited !== 3 || a.metrics?.after?.runtime?.credited !== 5, 'frozen metrics drift');
  fail(a.docs_ownership_sync?.status !== 'SKIP', 'ignored package ownership drift');
  fail(a.relocation?.path_independent_validator !== true || a.relocation?.relocation_self_test_required !== true, 'relocation contract drift');
  return errors;
}

export function validateDurable(root=resolve(here,'..')) {
 const errors=[]; const aPath=resolve(root,'docs/knowledge/ef-hyd-004-current-surface-reconciliation.json'),sPath=resolve(root,'docs/knowledge/ef-hyd-004-current-surface-reconciliation.schema.json'); const a=JSON.parse(readFileSync(aPath,'utf8')),s=JSON.parse(readFileSync(sPath,'utf8')); errors.push(...canonicalByteErrors('artifact',readFileSync(aPath,'utf8'),a),...canonicalByteErrors('schema',readFileSync(sPath,'utf8'),s),...validateArtifact(a,s,a)); if(hash(dirname(aPath),'ef-hyd-004-current-surface-reconciliation.json')!=='ab3a7e35b5cf61dc01f5966c93916573e2eb4776e984cea1bed741de9827649d') errors.push('artifact package hash drift'); if(hash(dirname(sPath),'ef-hyd-004-current-surface-reconciliation.schema.json')!=='63b33768f1a076cca4526cb7286f982d76c588e5ac30851ba48448064f0a5578') errors.push('schema package hash drift'); const src=JSON.parse(readFileSync(resolve(root,'docs/knowledge/baseline-renewal-source-index.json'),'utf8')),led=JSON.parse(readFileSync(resolve(root,'docs/knowledge/baseline-renewal-ledger.json'),'utf8')),row=src.rows?.['EF-HYD-004']?.accepted_record,lr=led.behaviors?.find(x=>x.behavior_id==='EF-HYD-004'); if(row?.provenance?.oracle?.status!=='UNKNOWN'||lr?.scenario?.oracle?.status!=='UNKNOWN') errors.push('parent oracle promotion'); if(!same(row?.nested_cases?.map(x=>x.case_id),a.proposed_nested_cases.map(x=>x.case_id))||row.nested_cases.some(x=>x.product_oracle_status!=='ORACLE_REQUIRED'||x.credit_allowed!==false||x.product_verdict_allowed!==false||x.scenario_oracle_inheritance!==false)) errors.push('nested partition drift'); const r=row.current_surface_oracle_reconciliation;if(!same(r,src.provenance?.ef_hyd_004_current_surface_reconciliation)||!same(r,lr?.current_surface_oracle_reconciliation)||!same(r,led.provenance?.ef_hyd_004_current_surface_reconciliation))errors.push('relational backlink drift');if(led.metrics.oracle_provenance.numerator!==103||led.metrics.automation_eligible_coverage.numerator!==3||led.metrics.runtime_terminal_coverage.numerator!==5||led.product.credit!==0)errors.push('metric/Product drift');return errors;}
const root=process.argv[2]?resolve(process.argv[2]):resolve(here,'..');const errors=validateDurable(root);if(errors.length){errors.forEach(e=>console.error('EF-HYD-004 DURABLE ERROR: '+e));process.exitCode=1}else console.log('EF-HYD-004 DURABLE RECONCILIATION: PASS');
