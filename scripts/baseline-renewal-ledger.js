#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const LEDGER = "docs/knowledge/baseline-renewal-ledger.json";
const SOURCE_INDEX = "docs/knowledge/baseline-renewal-source-index.json";
const PPT_METHODOLOGY = "docs/knowledge/powerpoint-normalization-methodology.json";
const PPT_METHODOLOGY_SCHEMA = "docs/knowledge/powerpoint-normalization-methodology.schema.json";
const ACCEPTED43 = "docs/knowledge/accepted43-design-linkage.json";
const ACCEPTED43_SCHEMA = "docs/knowledge/accepted43-design-linkage.schema.json";
const ACCEPTED43_TRANSITIONS = "docs/knowledge/accepted43-transition-reconciliation.json";
const ACCEPTED43_TRANSITIONS_SCHEMA = "docs/knowledge/accepted43-transition-reconciliation.schema.json";
const SAFE10_TRANSITIONS = "docs/knowledge/safe10-transition-reconciliation.json";
const SAFE10_TRANSITIONS_SCHEMA = "docs/knowledge/safe10-transition-reconciliation.schema.json";
const SAFE10_TRANSITIONS_SHA256 = "343b4fd81b6eede5fc4afc98e99dce4b9480759f000375ff44ec3c171c950dd7";
const SAFE10_TRANSITIONS_SCHEMA_SHA256 = "5860e9243029728ab54810754e7857ab47baeeab9068ae787eade2bdc49be486";
const SAFE25_TRANSITIONS = "docs/knowledge/safe25-transition-gap-reconciliation.json";
const SAFE25_TRANSITIONS_SCHEMA = "docs/knowledge/safe25-transition-gap-reconciliation.schema.json";
const SAFE25_TRANSITIONS_SHA256 = "f9e92eb26b7bfd6cf29acbcba17b44d1bc15e2910adf09e5279ca3fe0572eee2";
const SAFE25_TRANSITIONS_SCHEMA_SHA256 = "3a04454625552af355567e5d0c4d975cc1a61c8b71ce6a12cff92e4f5895684b";
const SAFE4_TRANSITIONS = "docs/knowledge/safe4-transition-reconciliation.json";
const SAFE4_TRANSITIONS_SCHEMA = "docs/knowledge/safe4-transition-reconciliation.schema.json";
const SAFE4_TRANSITIONS_SHA256 = "4895eed7dbd66bc2726af4822d91a6d9da82b2f6057ad3f2dc90347bb5e045fd";
const SAFE4_TRANSITIONS_SCHEMA_SHA256 = "3feb2782adf1a735f596dc8f536b59cae35a62069a0333e45549944e5c45c284";
const SAFE4_PROVENANCE = Object.freeze({"package":"d50e03bd323c87fe3c36499fd3c25880947ae7011a2510925c1864514dbda8cf","schema":"b153d432f50fbdeded5ca79645a2189d73f82862b78b911a32d12cf9184dfe4c","manifest":"842df0e6f338e3b55834d455fd456f4047bf1a09f18b22890c7ad081547547ef","adversarial":"f706d3fa7701938cff28f8c16915cedc8a4eb07279516183c3fa05150964cd6a"});
const SAFE15 = "docs/knowledge/safe15-aggregate-reconciliation.json";
const SAFE15_SCHEMA = "docs/knowledge/safe15-aggregate-reconciliation.schema.json";
const SAFE15_SHA256 = "419fbdfcc4dea1d31e9a0c80703acb11265b2ea7746b8795edaaf724e5e37a1f";
const SAFE15_SCHEMA_SHA256 = "e6c1dcd729c41177cd11339acf9df3517ca24a6313f0a2c9b9526c0e391a3756";
const SAFE15_REVIEW = Object.freeze({package:"9644475b73fc33fcb8382e602d0d67c9b660ecf9958b8d3b37474206c2c38738",schema:"d67ce41160a73f2b8f7d8d28ad6b7c83910f8f3e18344b805e9f70af72caed3c",manifest:"5c88889d91dac4d878370df0799d5710fadb68a296e24e285ecd5c1ff272d5fa",adversarial:"cb565e349dcd2c0231856dc8aac3416597e2621f07a8a3bbd8716a2220939d28"});
const RUNTIME29_MEMBERSHIP = "docs/knowledge/runtime29-membership-reconciliation.json";
const RUNTIME29_MEMBERSHIP_SCHEMA = "docs/knowledge/runtime29-membership-reconciliation.schema.json";
const RUNTIME29_MEMBERSHIP_SHA256 = "d4d08c88ffcb3c893700a547bdfae525a863637dce61d83ca75b48e4b7b186e2";
const RUNTIME29_MEMBERSHIP_SCHEMA_SHA256 = "1bf1249448a57264482a06dc5fc15a7c12fc83bf495bbc060dbd161573711890";
const RUNTIME29_REVIEW_PROVENANCE = Object.freeze({"package":"c40dae78f0acd10c5c6850d4643b3bec3688e6ff0ff294498fa0bbf8aacbbbc8","schema":"b171e01af472397b28541777bdb7766d049b7c63dae6154b1df8ebb4839ebb7c","manifest":"3f568863dc86878262ad2a3fbd888fe205f8dacebb268f75d055b50b8bbfc13d","adversarial":"008df7103c0d1e90c963f833a56435726bdc9623a325e7866f03c76d39bff4cd"});
const AUTOMATION12_RECONCILIATION = "docs/knowledge/automation12-membership-oracle-reconciliation.json";
const AUTOMATION12_RECONCILIATION_SCHEMA = "docs/knowledge/automation12-membership-oracle-reconciliation.schema.json";
const AUTOMATION12_RECONCILIATION_SHA256 = "7398dfde5e65231dde8559bbca823f4b775b5fac781884a9ba741df20f6ae9f7";
const AUTOMATION12_RECONCILIATION_SCHEMA_SHA256 = "1f73c6dc567268a98e10316ba12d17520b7cdbf2bbb3e23b5dbbe5b5a0b3bb3e";
const AUTOMATION12_REVIEW = Object.freeze({package:"de6f6e3a5b51d1e697cdfe0c9581863aafe1668a7f34df0f03e81b03cdb53566",schema:"3393dbe60fd9161364d46d869fd38ac602d9f437a001c94db2808a46b14932d8",adversarial:"db1f8eb1c50f6ef00f328bf272322c011a8cc323f7aba765ec2c34f04329f145",manifest:"8c753bd4f15ef6b1c9c022edfdc7bc76af3749eaad45b92f0858b5027cbed2c1"});
const PPT_REMAINING28 = "docs/knowledge/ppt-remaining28-reconciliation.json";
const PPT_REMAINING28_SCHEMA = "docs/knowledge/ppt-remaining28-reconciliation.schema.json";
const PPT_REMAINING28_SHA256 = "a191be9e2546b0a98199c2b9a1fca8ca7a6a05552181d7629fdeb0f215a15c5a";
const PPT_REMAINING28_SCHEMA_SHA256 = "83dd8e0567028bd38cef1a722b6474017bb7d641322290e77910642f17880871";
const PPT_REMAINING28_REVIEW = Object.freeze({"reconciliation":"6ad0fd6f421eadfb762633a66ea8184f069a62e9ad7a942de7a26bb8d012a564","schema":"272fc58ffb8497b34227cb60fd5c1b7dbb402a4ab9e7380fda0c0e53ecf40791","manifest":"2a22bdcb52394853876120d1a18d1f242d2b27b2e4a3d6e4970287148154ba45","adversarial":"8983e00aee1199d924cdf407ab9d733173bbd7574cfc8c27dabd2e5d1a11bedd"});
const SAFE25_PROVENANCE = Object.freeze({
  package: "fd9f2afcc49c2ae2004ef9fa1e9b3c28ad5f5eacb1668bc7824b7e91adcb83e2",
  schema: "fd8eb327f6c94f0894954f734e74a7165e17e0e28dd564d88f128838fbbe60f9",
  manifest: "a5230971853c6d9bee5b5a46dc85630edbc2110d4cc6d3cb4c382ccb0a16538d",
});
const SAFE10_PROVENANCE = Object.freeze({
  package: "afbd6b8e793865ff21228006405846f96e2fdd7f612a4ece024f02eeaa4ad667",
  manifest: "6a369fbb48776fe68330c8a1abdc5f72451176ddb1bde40e19d497994760c328",
});
const ACCEPTED43_TRANSITIONS_PROVENANCE = Object.freeze({
  package: "04f6f2676a40cf961687988a7f0e8186dd5ba6a291e67945a0d0da621a41b33b",
  manifest: "f5ae50bd063493b4c241ddfe776ec52b7b6f1ce390f7b4e5fa5db67dcc42bf69",
});
const ACCEPTED43_SHA256 = "c0a36ff1cec6c98aac9de475132264888ed2020944ab706062b3297bec27ea5e";
const ACCEPTED43_PROVENANCE = Object.freeze({
  aggregate: "651837e90923fc523a17b8cd27d70b1eb5535085611d0c3ca9249ecb375ea1e3",
  manifest: "8897d5fedbc468ed6ce022bc6f319fb9744c2eff03aa5ddff3ca53e124523d3f",
  membership: "d9f89afb7e949d971186fd684a37cb0aba7b9d26153aa86e995a1e9688f81357",
  membership_manifest: "6c9d7291c62c2ba2c3624a5e5fea964ada2fb0ed1f4cddcc2859dd5c12e392b6",
});
const PPT_SOURCE_CONTRACT_SHA256 = "29e65109556c7823d4923bf7ae2b45260f1ac2c0a702fe7c8bb1a66858b24a8c";
const ALLOWED_ORACLES = new Set(["PROVEN_EXPECTED", "ORACLE_REQUIRED", "UNKNOWN"]);
const ALLOWED_TESTABILITY = new Set(["BLOCKED", "CANDIDATE", "CANDIDATE_AFTER_SHARED_FOUNDATION", "PARTIAL_ORACLE_REQUIRED", "SUBSTANTIVE_CANDIDATE", "TERMINAL_TESTABILITY", "TESTABILITY_CANDIDATE"]);
const ALLOWED_LINKAGE = new Set(["GAP", "OUTSIDE_BATCH7_LINKAGE_DENOMINATOR", "PARTIAL"]);
const ALLOWED_ACCEPTED_LINKAGE = new Set(["GAP", "KEEP", "REWRITE", "UNKNOWN"]);
const ALLOWED_PPT_APPLICABILITY = new Set(["APPLICABLE", "NOT_APPLICABLE", "UNKNOWN"]);
const ALLOWED_PPT_ORACLES = new Set(["ORACLE_REQUIRED", "NOT_APPLICABLE", "UNKNOWN"]);
const ALLOWED_PROVENANCE = new Set(["CONFIRMED", "UNKNOWN"]);
const ALLOWED_INVENTORY = new Set(["TERMINAL", "UNCLASSIFIED"]);
const ALLOWED_RISKS = new Set(["P0", "P1", "P2", "P3"]);

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  return value;
}

function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function resolvePointer(document, pointer) {
  if (!nonempty(pointer) || !pointer.startsWith("/")) return undefined;
  return pointer.slice(1).split("/").reduce((value, token) => value?.[token.replaceAll("~1", "/").replaceAll("~0", "~")], document);
}

function validateBasis(basis, sourceIndex, sourceIndexSha256, label, errors) {
  if (!basis || basis.path !== SOURCE_INDEX || basis.sha256 !== sourceIndexSha256 || resolvePointer(sourceIndex, basis.property) === undefined) {
    errors.push(`invalid basis ${label}`);
  }
}

function validateOwnerActionRisk(value, label, errors) {
  for (const field of ["owner", "next_action", "residual_risk"]) if (!nonempty(value?.[field])) errors.push(`missing ${label} ${field}`);
}

function validateConstSchema(value, schema, pointer = "$") {
  const errors = [];
  if (Object.hasOwn(schema, "const") && JSON.stringify(value) !== JSON.stringify(schema.const)) errors.push(`${pointer} const drift`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${pointer} enum drift`);
  if (schema.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [`${pointer} must be object`];
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) errors.push(`${pointer} missing ${key}`);
    if (schema.additionalProperties === false) for (const key of Object.keys(value)) if (!Object.hasOwn(schema.properties || {}, key)) errors.push(`${pointer} unexpected ${key}`);
    for (const [key, child] of Object.entries(schema.properties || {})) if (Object.hasOwn(value, key)) errors.push(...validateConstSchema(value[key], child, `${pointer}.${key}`));
  }
  if (schema.type === "array") {
    if (!Array.isArray(value)) return [`${pointer} must be array`];
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${pointer} minItems drift`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${pointer} maxItems drift`);
    if (schema.uniqueItems && new Set(value.map((item) => JSON.stringify(item))).size !== value.length) errors.push(`${pointer} duplicate item`);
    for (const [index, child] of (schema.prefixItems || []).entries()) if (index < value.length) errors.push(...validateConstSchema(value[index], child, `${pointer}[${index}]`));
    if (schema.items && typeof schema.items === "object") for (const [index, item] of value.entries()) errors.push(...validateConstSchema(item, schema.items, `${pointer}[${index}]`));
    if (schema.items === false && value.length > (schema.prefixItems || []).length) errors.push(`${pointer} unexpected item`);
  }
  return errors;
}

function validate(document, sourceIndex = null, sourceIndexSha256 = null) {
  const errors = [];
  const rows = document.behaviors;
  if (!Array.isArray(rows)) return ["behaviors must be an array"];
  const accepted43Ids = new Set(document.provenance?.accepted43?.behavior_ids || []);
  if (accepted43Ids.size !== 43) errors.push("accepted43 behavior membership drift");
  const behaviorIds = new Set();
  const scenarioIds = new Set();
  const caseIds = new Set();
  const oracle = { PROVEN_EXPECTED: 0, ORACLE_REQUIRED: 0, UNKNOWN: 0 };
  const linkage = { PARTIAL: 0, GAP: 0 };
  const inventory = { TERMINAL: 0, UNCLASSIFIED: 0 };
  const inventoryByPriority = { P0: { numerator: 0, denominator: 0 }, P1: { numerator: 0, denominator: 0 }, P2: { numerator: 0, denominator: 0 }, P3: { numerator: 0, denominator: 0 } };
  let powerpoint = 0;
  for (const row of rows) {
    if (behaviorIds.has(row.behavior_id)) errors.push(`duplicate behavior_id ${row.behavior_id}`);
    behaviorIds.add(row.behavior_id);
    if (!row.scenario || row.scenario.behavior_id !== row.behavior_id) errors.push(`broken scenario parent ${row.behavior_id}`);
    if (!row.scenario?.scenario_id || scenarioIds.has(row.scenario.scenario_id)) errors.push(`duplicate/missing scenario ${row.behavior_id}`);
    scenarioIds.add(row.scenario?.scenario_id);
    if (!ALLOWED_ORACLES.has(row.scenario?.oracle?.status)) errors.push(`invalid oracle status ${row.behavior_id}`);
    else oracle[row.scenario.oracle.status] += 1;
    if (!Array.isArray(row.scenario?.cases) || row.scenario.cases.length === 0) errors.push(`missing cases ${row.behavior_id}`);
    for (const item of row.scenario?.cases || []) {
      if (item.behavior_id !== row.behavior_id || item.scenario_id !== row.scenario.scenario_id) errors.push(`broken case parent ${item.case_id}`);
      if (accepted43Ids.has(row.behavior_id) && !["unit", "component", "api", "ui", "e2e"].includes(item.primary_layer)) errors.push(`invalid case primary_layer ${item.case_id}`);
      if (!item.case_id || caseIds.has(item.case_id)) errors.push(`duplicate/missing case ${item.case_id}`);
      caseIds.add(item.case_id);
    }
    if (!ALLOWED_TESTABILITY.has(row.scenario?.testability?.disposition)) errors.push(`invalid testability disposition ${row.behavior_id}`);
    if (!ALLOWED_LINKAGE.has(row.linkage?.disposition)) errors.push(`invalid linkage disposition ${row.behavior_id}`);
    if (row.linkage?.disposition === "OUTSIDE_BATCH7_LINKAGE_DENOMINATOR" && !ALLOWED_ACCEPTED_LINKAGE.has(row.linkage?.accepted_source_disposition)) errors.push(`invalid accepted linkage disposition ${row.behavior_id}`);
    if (!ALLOWED_PPT_APPLICABILITY.has(row.powerpoint?.applicability)) errors.push(`invalid PowerPoint applicability ${row.behavior_id}`);
    if (!ALLOWED_PPT_ORACLES.has(row.powerpoint?.oracle_status)) errors.push(`invalid PowerPoint oracle status ${row.behavior_id}`);
    if (!ALLOWED_PROVENANCE.has(row.provenance?.provenance_status)) errors.push(`invalid provenance status ${row.behavior_id}`);
    if (!ALLOWED_INVENTORY.has(row.inventory?.classification)) errors.push(`invalid inventory classification ${row.behavior_id}`);
    else inventory[row.inventory.classification] += 1;
    if (!ALLOWED_RISKS.has(row.risk)) errors.push(`invalid risk ${row.behavior_id}`);
    else {
      inventoryByPriority[row.risk].denominator += 1;
      if (row.inventory?.classification === "TERMINAL") inventoryByPriority[row.risk].numerator += 1;
    }
    if (!nonempty(row.inventory?.disposition) || !nonempty(row.inventory?.evidence)) errors.push(`missing inventory evidence ${row.behavior_id}`);
    if (row.linkage.disposition === "PARTIAL") linkage.PARTIAL += 1;
    if (row.linkage.disposition === "GAP") linkage.GAP += 1;
    if (row.runtime_applicable !== "UNKNOWN_MEMBERSHIP_AGGREGATE_29") errors.push(`runtime membership must remain explicit UNKNOWN ${row.behavior_id}`);
    if (row.powerpoint.applicability !== "NOT_APPLICABLE") powerpoint += 1;
    validateOwnerActionRisk(row.scenario.oracle, `oracle ${row.behavior_id}`, errors);
    validateOwnerActionRisk(row.scenario.testability, `testability ${row.behavior_id}`, errors);
    validateOwnerActionRisk(row.linkage, `linkage ${row.behavior_id}`, errors);
    validateOwnerActionRisk(row.provenance, `provenance ${row.behavior_id}`, errors);
    if (["PROVEN_EXPECTED", "ORACLE_REQUIRED"].includes(row.scenario.oracle.status) && (!Array.isArray(row.scenario.oracle.evidence_refs) || row.scenario.oracle.evidence_refs.length === 0)) errors.push(`missing oracle evidence refs ${row.behavior_id}`);
    if (sourceIndex) {
      validateBasis(row.basis, sourceIndex, sourceIndexSha256, `row ${row.behavior_id}`, errors);
      validateBasis(row.scenario.oracle.basis, sourceIndex, sourceIndexSha256, `oracle ${row.behavior_id}`, errors);
      validateBasis(row.scenario.testability.basis, sourceIndex, sourceIndexSha256, `testability ${row.behavior_id}`, errors);
      validateBasis(row.linkage.basis, sourceIndex, sourceIndexSha256, `linkage ${row.behavior_id}`, errors);
      validateBasis(row.powerpoint.basis, sourceIndex, sourceIndexSha256, `PowerPoint ${row.behavior_id}`, errors);
      validateBasis(row.provenance.basis, sourceIndex, sourceIndexSha256, `provenance ${row.behavior_id}`, errors);
      for (const [index, ref] of (row.scenario.oracle.evidence_refs || []).entries()) validateBasis(ref, sourceIndex, sourceIndexSha256, `oracle evidence ${row.behavior_id}/${index}`, errors);
    }
    if ((row.scenario.oracle.evidence || []).some((ref) => ref === `behavior:${row.behavior_id}` || ref === `frozen-inventory:${row.behavior_id}`)) errors.push(`self-referential oracle evidence ${row.behavior_id}`);
    if (!row.source_sha || !Array.isArray(row.source_evidence) || row.source_evidence.length === 0) errors.push(`missing source evidence ${row.behavior_id}`);
  }
  if (sourceIndex) {
    const indexedAccepted43 = Object.entries(sourceIndex.rows || {})
      .filter(([, value]) => value?.origin?.artifact === "docs/knowledge/accepted43-design-linkage.json")
      .map(([id]) => id)
      .sort();
    if (JSON.stringify([...accepted43Ids].sort()) !== JSON.stringify(indexedAccepted43)) errors.push("accepted43 source-index membership drift");
  }
  const actual = { behaviors: rows.length, scenarios: scenarioIds.size, cases: caseIds.size, oracle, linkage, runtime_applicable: 29, powerpoint_applicable: powerpoint, inventory, inventory_by_priority: inventoryByPriority };
  if (JSON.stringify(canonical(actual)) !== JSON.stringify(canonical(document.closed_counts))) errors.push(`closed_counts drift: ${JSON.stringify(actual)}`);
  if (rows.length !== 171 || scenarioIds.size !== 171 || caseIds.size !== 315) errors.push("closed population drift");
  if (oracle.PROVEN_EXPECTED + oracle.ORACLE_REQUIRED !== 103 || oracle.UNKNOWN !== 68) errors.push("oracle count drift");
  if (linkage.PARTIAL !== 11 || linkage.GAP !== 45) errors.push("linkage count drift");
  if (document.provenance?.runtime_membership !== "EXACT_29_CASE_IDS_DURABLE; denominator policy not frozen; runtime credit=0") errors.push("runtime membership provenance drift");
  if (powerpoint !== 52) errors.push("PowerPoint count drift");
  const terminalIds = rows.filter((row) => row.inventory?.classification === "TERMINAL").map((row) => row.behavior_id).sort();
  if (JSON.stringify(terminalIds) !== JSON.stringify(document.provenance?.inventory_terminal_ids)) errors.push("terminal inventory membership drift");
  const expectedMetrics = {
    accepted_test_design: { numerator: 171, denominator: 171 },
    automation_eligible_coverage: { numerator: 3, denominator: 12 },
    docs_ownership_sync: { numerator: 161, denominator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" },
    inventory_classification: { numerator: 171, denominator: 171 },
    oracle_provenance: { numerator: 103, denominator: 171 },
    powerpoint_qa_mapping: { numerator: 52, denominator: 52 },
    powerpoint_product_parity: { numerator: 0, denominator: 52 },
    runtime_terminal_coverage: { numerator: 5, denominator: 29 },
  };
  if (JSON.stringify(canonical(document.metrics)) !== JSON.stringify(canonical(expectedMetrics))) errors.push("metrics drift");
  if (JSON.stringify(document.product) !== JSON.stringify({ credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("product verdict drift");
  const stageIds = ["EF-NUM-001", "EF-NUM-002", "PPTX-IMP-006"];
  if (JSON.stringify([...behaviorIds].filter((id) => stageIds.includes(id)).sort()) !== JSON.stringify(stageIds)) errors.push("stage delta membership drift");
  if (sourceIndex) {
    const sourceRows = Object.values(sourceIndex.rows || {});
    if (sourceRows.length !== 171) errors.push("source index population drift");
    if (sourceRows.some((item) => ["d3e41c92a957048e54f65a5cae0f84be251a82f6", "1b76455ada835eb41c54dd81b628017894ff9905"].includes(item.accepted_record?.source_sha))) errors.push("superseded source SHA remains");
  }
  return errors;
}

function load(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, LEDGER), "utf8"));
}

function validateFile(root = ROOT) {
  const file = path.join(root, LEDGER);
  const raw = fs.readFileSync(file, "utf8");
  const document = JSON.parse(raw);
  const sourceRaw = fs.readFileSync(path.join(root, SOURCE_INDEX), "utf8");
  const sourceIndex = JSON.parse(sourceRaw);
  const sourceIndexSha256 = require("node:crypto").createHash("sha256").update(sourceRaw).digest("hex");
  const errors = validate(document, sourceIndex, sourceIndexSha256);
  const requirements = JSON.parse(fs.readFileSync(path.join(root, "docs/knowledge/requirements.json"), "utf8"));
  const productAcceptance = JSON.parse(fs.readFileSync(path.join(root, "docs/knowledge/product-requirement-acceptance.json"), "utf8"));
  const stateMachines = JSON.parse(fs.readFileSync(path.join(root, "docs/models/state-machines/state-machines.json"), "utf8"));
  const acceptedRaw = fs.readFileSync(path.join(root, ACCEPTED43), "utf8");
  const accepted = JSON.parse(acceptedRaw);
  const acceptedSha256 = require("node:crypto").createHash("sha256").update(acceptedRaw).digest("hex");
  const acceptedSchemaRaw = fs.readFileSync(path.join(root, ACCEPTED43_SCHEMA), "utf8");
  const acceptedSchema = JSON.parse(acceptedSchemaRaw);
  const transitionsRaw = fs.readFileSync(path.join(root, ACCEPTED43_TRANSITIONS), "utf8");
  const transitions = JSON.parse(transitionsRaw);
  const transitionsSchemaRaw = fs.readFileSync(path.join(root, ACCEPTED43_TRANSITIONS_SCHEMA), "utf8");
  const transitionsSchema = JSON.parse(transitionsSchemaRaw);
  const safe10Raw = fs.readFileSync(path.join(root, SAFE10_TRANSITIONS), "utf8");
  const safe10 = JSON.parse(safe10Raw);
  const safe10SchemaRaw = fs.readFileSync(path.join(root, SAFE10_TRANSITIONS_SCHEMA), "utf8");
  const safe10Schema = JSON.parse(safe10SchemaRaw);
  const safe25Raw = fs.readFileSync(path.join(root, SAFE25_TRANSITIONS), "utf8");
  const safe25 = JSON.parse(safe25Raw);
  const safe25SchemaRaw = fs.readFileSync(path.join(root, SAFE25_TRANSITIONS_SCHEMA), "utf8");
  const safe25Schema = JSON.parse(safe25SchemaRaw);
  const safe4Raw = fs.readFileSync(path.join(root, SAFE4_TRANSITIONS), "utf8");
  const safe4 = JSON.parse(safe4Raw);
  const safe4SchemaRaw = fs.readFileSync(path.join(root, SAFE4_TRANSITIONS_SCHEMA), "utf8");
  const safe4Schema = JSON.parse(safe4SchemaRaw);
  const safe15Raw = fs.readFileSync(path.join(root, SAFE15), "utf8");
  const safe15 = JSON.parse(safe15Raw);
  const safe15SchemaRaw = fs.readFileSync(path.join(root, SAFE15_SCHEMA), "utf8");
  const safe15Schema = JSON.parse(safe15SchemaRaw);
  const runtime29Raw = fs.readFileSync(path.join(root, RUNTIME29_MEMBERSHIP), "utf8");
  const runtime29 = JSON.parse(runtime29Raw);
  const runtime29SchemaRaw = fs.readFileSync(path.join(root, RUNTIME29_MEMBERSHIP_SCHEMA), "utf8");
  const runtime29Schema = JSON.parse(runtime29SchemaRaw);
  const automation12Raw = fs.readFileSync(path.join(root, AUTOMATION12_RECONCILIATION), "utf8");
  const automation12 = JSON.parse(automation12Raw);
  const automation12SchemaRaw = fs.readFileSync(path.join(root, AUTOMATION12_RECONCILIATION_SCHEMA), "utf8");
  const automation12Schema = JSON.parse(automation12SchemaRaw);
  const pptRemainingRaw = fs.readFileSync(path.join(root, PPT_REMAINING28), "utf8");
  const pptRemaining = JSON.parse(pptRemainingRaw);
  const pptRemainingSchemaRaw = fs.readFileSync(path.join(root, PPT_REMAINING28_SCHEMA), "utf8");
  const pptRemainingSchema = JSON.parse(pptRemainingSchemaRaw);
  const methodologyRaw = fs.readFileSync(path.join(root, PPT_METHODOLOGY), "utf8");
  const methodology = JSON.parse(methodologyRaw);
  const methodologySchemaRaw = fs.readFileSync(path.join(root, PPT_METHODOLOGY_SCHEMA), "utf8");
  const methodologySchema = JSON.parse(methodologySchemaRaw);
  if (document.provenance?.durable_source_index?.path !== SOURCE_INDEX || document.provenance?.durable_source_index?.sha256 !== sourceIndexSha256) errors.push("source index binding drift");
  if (sourceRaw !== `${JSON.stringify(canonical(sourceIndex))}\n`) errors.push("source index canonical bytes drift");
  if (raw !== `${JSON.stringify(canonical(document))}\n`) errors.push("canonical bytes drift");
  if (acceptedRaw !== `${JSON.stringify(canonical(accepted))}\n`) errors.push("accepted43 canonical bytes drift");
  if (acceptedSha256 !== ACCEPTED43_SHA256) errors.push("accepted43 immutable bytes drift");
  if (acceptedSchemaRaw !== `${JSON.stringify(canonical(acceptedSchema), null, 2)}\n`) errors.push("accepted43 schema canonical bytes drift");
  errors.push(...validateConstSchema(accepted, acceptedSchema).map((error) => `accepted43 schema: ${error}`));
  if (acceptedSchema.$schema !== "https://json-schema.org/draft/2020-12/schema" || acceptedSchema.additionalProperties !== false) errors.push("accepted43 closed schema authority drift");
  if (transitionsRaw !== `${JSON.stringify(canonical(transitions))}\n`) errors.push("accepted43 transitions canonical bytes drift");
  if (transitionsSchemaRaw !== `${JSON.stringify(canonical(transitionsSchema), null, 2)}\n`) errors.push("accepted43 transitions schema canonical bytes drift");
  errors.push(...validateConstSchema(transitions, transitionsSchema).map((error) => `accepted43 transitions schema: ${error}`));
  if (transitionsSchema.$schema !== "https://json-schema.org/draft/2020-12/schema" || transitionsSchema.additionalProperties !== false) errors.push("accepted43 transitions closed schema authority drift");
  if (transitions.provenance?.package_sha256 !== ACCEPTED43_TRANSITIONS_PROVENANCE.package || transitions.provenance?.manifest_sha256 !== ACCEPTED43_TRANSITIONS_PROVENANCE.manifest) errors.push("accepted43 transitions immutable provenance drift");
  if (safe10Raw !== `${JSON.stringify(canonical(safe10))}\n`) errors.push("safe10 transitions canonical bytes drift");
  if (safe10SchemaRaw !== `${JSON.stringify(canonical(safe10Schema), null, 2)}\n`) errors.push("safe10 transitions schema canonical bytes drift");
  const safe10Sha256 = require("node:crypto").createHash("sha256").update(safe10Raw).digest("hex");
  const safe10SchemaSha256 = require("node:crypto").createHash("sha256").update(safe10SchemaRaw).digest("hex");
  if (safe10Sha256 !== SAFE10_TRANSITIONS_SHA256 || safe10SchemaSha256 !== SAFE10_TRANSITIONS_SCHEMA_SHA256) errors.push("safe10 immutable bytes drift");
  errors.push(...validateConstSchema(safe10, safe10Schema).map((error) => `safe10 transitions schema: ${error}`));
  if (safe10Schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || safe10Schema.additionalProperties !== false) errors.push("safe10 transitions closed schema authority drift");
  if (safe10.provenance?.reviewed_package?.sha256 !== SAFE10_PROVENANCE.package || safe10.provenance?.reviewed_manifest?.sha256 !== SAFE10_PROVENANCE.manifest) errors.push("safe10 immutable provenance drift");
  if (safe10.status !== "ACCEPTED_QA_INVENTORY_RECONCILIATION_NOT_PRODUCT_PASS" || JSON.stringify(safe10.unchanged_authority) !== JSON.stringify({ implementation_status: "NOT_RUN", product_credit: 0, product_pass: false, product_verdict: "NOT_ISSUED", runtime_credit: 0, runtime_executed: false })) errors.push("safe10 product/runtime authority drift");
  const safe10Rows = Array.isArray(safe10.rows) ? safe10.rows : [];
  const safe10Ids = safe10Rows.map((row) => row.behavior_id);
  if (safe10Rows.length !== 10 || new Set(safe10Ids).size !== 10 || JSON.stringify(safe10Ids) !== JSON.stringify(safe10.membership) || safe10.counts?.accepted_transition !== 2 || safe10.counts?.terminal_oracle_required !== 8 || safe10.counts?.prior_unclassified !== 10 || safe10.metrics_after?.inventory_classification?.numerator !== 99 || safe10.metrics_after?.unclassified !== 72 || safe10.metrics_after?.P0?.numerator !== 25 || safe10.metrics_after?.P1?.numerator !== 66) errors.push("safe10 membership/counter drift");
  if (safe10Ids.some((id) => ["EF-NUM-001", "EF-NUM-002", "EF-AI-004"].includes(id)) || JSON.stringify(safe10.excluded_double_count_ids) !== JSON.stringify(["EF-NUM-001", "EF-NUM-002"]) || !safe10.excluded_after_source_review?.["EF-AI-004"]) errors.push("safe10 exclusion/double-count drift");
  for (const row of safe10Rows) {
    const ledgerRow = document.behaviors.find((item) => item.behavior_id === row.behavior_id);
    const sourceRecord = sourceIndex.rows?.[row.behavior_id]?.accepted_record;
    const transition = sourceRecord?.safe10_transition;
    if (!ledgerRow || !sourceRecord || sourceRecord.inventory?.classification !== "TERMINAL" || ledgerRow.inventory?.classification !== "TERMINAL" || ledgerRow.inventory?.disposition !== row.transition_classification || ledgerRow.inventory?.evidence !== `${SAFE10_TRANSITIONS}#/rows/${row.behavior_id}`) errors.push(`safe10 synchronized ledger drift ${row.behavior_id}`);
    if (!transition || transition.behavior_id !== row.behavior_id || transition.transition_id !== row.transition_id || transition.from_state !== row.from_state || transition.action !== row.action || transition.to_state !== row.to_state || transition.source_sha !== row.source_sha || JSON.stringify(transition.accepted_source_refs) !== JSON.stringify(row.accepted_source_refs) || JSON.stringify(transition.resolved_source_refs) !== JSON.stringify(row.resolved_source_refs) || JSON.stringify(transition.unresolved_source_refs) !== JSON.stringify(row.unresolved_source_refs) || transition.product_verdict !== "NOT_ISSUED" || transition.implementation_status !== "NOT_RUN" || transition.credit !== 0) errors.push(`safe10 source partition/provenance drift ${row.behavior_id}`);
    const partition = [...(row.resolved_source_refs || []), ...(row.unresolved_source_refs || []).map((item) => item.ref)].sort();
    if (JSON.stringify(partition) !== JSON.stringify([...(row.accepted_source_refs || [])].sort()) || !(row.resolved_source_refs || []).every((ref) => ref.includes("::")) || !(row.unresolved_source_refs || []).every((item) => item.reason === "MISSING_SYMBOL_IN_ACCEPTED_REF" && nonempty(item.owner) && nonempty(item.next_action) && nonempty(item.residual_risk))) errors.push(`safe10 accepted source refs partition drift ${row.behavior_id}`);
  }
  const safe10Binding = document.provenance?.safe10_transition_reconciliation;
  if (safe10Binding?.path !== SAFE10_TRANSITIONS || safe10Binding?.sha256 !== safe10Sha256 || JSON.stringify(safe10Binding?.behavior_ids) !== JSON.stringify(safe10Ids) || JSON.stringify(safe10Binding?.excluded_behavior_ids) !== JSON.stringify(["EF-AI-004"])) errors.push("safe10 ledger binding drift");
  if (safe25Raw !== `${JSON.stringify(canonical(safe25))}\n`) errors.push("safe25 canonical bytes drift");
  if (safe25SchemaRaw !== `${JSON.stringify(canonical(safe25Schema), null, 2)}\n`) errors.push("safe25 schema canonical bytes drift");
  const safe25Sha256 = require("node:crypto").createHash("sha256").update(safe25Raw).digest("hex");
  const safe25SchemaSha256 = require("node:crypto").createHash("sha256").update(safe25SchemaRaw).digest("hex");
  if (safe25Sha256 !== SAFE25_TRANSITIONS_SHA256 || safe25SchemaSha256 !== SAFE25_TRANSITIONS_SCHEMA_SHA256) errors.push("safe25 immutable bytes drift");
  errors.push(...validateConstSchema(safe25, safe25Schema).map((error) => `safe25 schema: ${error}`));
  if (safe25Schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || safe25Schema.additionalProperties !== false) errors.push("safe25 closed schema authority drift");
  if (safe25.provenance?.reviewed_package?.sha256 !== SAFE25_PROVENANCE.package || safe25.provenance?.reviewed_schema?.sha256 !== SAFE25_PROVENANCE.schema || safe25.provenance?.reviewed_manifest?.sha256 !== SAFE25_PROVENANCE.manifest) errors.push("safe25 immutable provenance drift");
  const safe25Rows = Array.isArray(safe25.rows) ? safe25.rows : [];
  const safe25Ids = safe25Rows.map((row) => row.behavior_id);
  const excluded47 = Object.values(safe25.excluded_partitions || {}).flat().sort();
  const currentUnclassifiedIds = document.behaviors.filter((row) => row.inventory?.classification === "UNCLASSIFIED").map((row) => row.behavior_id).sort();
  const safe4IdsPre = new Set(safe4.membership || []);
  const safe15IdsPre = new Set(safe15.membership || []);
  const r1IdsPre = new Set(document.provenance?.r1_acceptance_reconciliation?.inventory_behavior_ids || []);
  const priorTerminalIds = document.provenance.inventory_terminal_ids.filter((id) => !safe25Ids.includes(id) && !safe4IdsPre.has(id) && !safe15IdsPre.has(id) && !r1IdsPre.has(id));
  if (safe25.status !== "ACCEPTED_QA_INVENTORY_RECONCILIATION_NOT_PRODUCT_PASS" || safe25Rows.length !== 25 || new Set(safe25Ids).size !== 25 || JSON.stringify(safe25Ids) !== JSON.stringify(safe25.membership) || excluded47.length !== 47 || new Set(excluded47).size !== 47 || safe25Ids.some((id) => excluded47.includes(id)) || JSON.stringify(excluded47) !== JSON.stringify([...currentUnclassifiedIds, ...safe4IdsPre, ...safe15IdsPre, ...r1IdsPre].sort()) || priorTerminalIds.length !== 99) errors.push("safe25 membership/excluded47/terminal99 drift");
  if (safe25.counts?.testability_gap !== 25 || safe25.counts?.prior_unclassified !== 25 || safe25.counts?.excluded !== 47 || safe25.metrics_before?.inventory_classification?.numerator !== 99 || safe25.metrics_after?.inventory_classification?.numerator !== 124 || safe25.metrics_after?.P0?.numerator !== 30 || safe25.metrics_after?.P1?.numerator !== 86 || safe25.metrics_after?.unclassified !== 47) errors.push("safe25 counter drift");
  const expectedSafe25HistoricalMetrics = {
    accepted_test_design: { denominator: 171, numerator: 171 },
    automation_eligible_coverage: { denominator: 12, numerator: 1 },
    docs_ownership_sync: { denominator: 161, numerator: 161, reason: "accepted Product requirements ownership reconciliation; design rows are not ownership parents" },
    oracle_provenance: { denominator: 171, numerator: 103 },
    powerpoint_product_parity: { denominator: 53, numerator: 0 },
    powerpoint_qa_mapping: { denominator: 53, numerator: 25 },
    runtime_terminal_coverage: { denominator: 29, numerator: 0 },
  };
  const safe25HistoricalAuthority = {
    other_metrics: expectedSafe25HistoricalMetrics,
    product: { credit: 0, pass: false, verdict: "NOT_ISSUED" },
    product_credit: 0,
    product_verdict: "NOT_ISSUED",
    runtime_credit: 0,
    runtime_executed: false,
  };
  const currentExact3Successor = {
    automation_eligible_coverage: { denominator: 12, numerator: 3 },
    runtime_terminal_coverage: { denominator: 29, numerator: 5 },
  };
  if (JSON.stringify(canonical(safe25.unchanged_authority)) !== JSON.stringify(canonical(safe25HistoricalAuthority))) errors.push("safe25 historical Product/runtime authority drift");
  if (JSON.stringify(canonical({ automation_eligible_coverage: document.metrics?.automation_eligible_coverage, runtime_terminal_coverage: document.metrics?.runtime_terminal_coverage })) !== JSON.stringify(canonical(currentExact3Successor)) || JSON.stringify(document.product) !== JSON.stringify({ credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("current exact3 successor Product/runtime authority drift");
  for (const [index, row] of safe25Rows.entries()) {
    const ledgerRow = document.behaviors.find((item) => item.behavior_id === row.behavior_id);
    const sourceRecord = sourceIndex.rows?.[row.behavior_id]?.accepted_record;
    const relation = sourceRecord?.safe25_transition_gap;
    const evidence = `${SAFE25_TRANSITIONS}#/rows/${index}`;
    if (!ledgerRow || !sourceRecord || ledgerRow.inventory?.classification !== "TERMINAL" || ledgerRow.inventory?.disposition !== "TESTABILITY_GAP" || ledgerRow.inventory?.evidence !== evidence || JSON.stringify(sourceRecord.inventory) !== JSON.stringify(ledgerRow.inventory)) errors.push(`safe25 synchronized ledger drift ${row.behavior_id}`);
    if (!relation || relation.artifact !== SAFE25_TRANSITIONS || relation.artifact_pointer !== `/rows/${index}` || JSON.stringify(canonical(Object.fromEntries(Object.entries(relation).filter(([key]) => !["artifact", "artifact_pointer"].includes(key))))) !== JSON.stringify(canonical(row))) errors.push(`safe25 source relation drift ${row.behavior_id}`);
    if (row.classification !== "TESTABILITY_GAP" || row.terminal_design_status !== "TESTABILITY_GAP" || row.from_state !== "UNKNOWN_FROM" || row.action !== "UNKNOWN: frozen row не связывает behavior ID с атомарным публичным действием" || row.to_state !== "UNKNOWN_TO" || row.credit !== 0 || row.implementation_status !== "NOT_RUN" || row.product_verdict !== "NOT_ISSUED") errors.push(`safe25 UNKNOWN gap semantics drift ${row.behavior_id}`);
    const expectedPointers = { action: `/rows/${row.behavior_id}/accepted_record/public_or_source_action`, next_action: `/rows/${row.behavior_id}/accepted_record/next_action`, owner: `/rows/${row.behavior_id}/accepted_record/owner`, residual_risk: `/rows/${row.behavior_id}/accepted_record/residual_risk`, source_refs: `/rows/${row.behavior_id}/accepted_record/source_refs`, states: `/rows/${row.behavior_id}/accepted_record/states`, status: `/rows/${row.behavior_id}/accepted_record/terminal_design_status` };
    if (JSON.stringify(row.pointers) !== JSON.stringify(expectedPointers) || Object.values(row.pointers || {}).some((pointer) => resolvePointer(sourceIndex, pointer) === undefined) || row.owner !== resolvePointer(sourceIndex, row.pointers.owner) || row.next_action !== resolvePointer(sourceIndex, row.pointers.next_action) || row.residual_risk !== resolvePointer(sourceIndex, row.pointers.residual_risk) || JSON.stringify(row.source_refs) !== JSON.stringify(resolvePointer(sourceIndex, row.pointers.source_refs))) errors.push(`safe25 pointer/owner/source drift ${row.behavior_id}`);
  }
  const safe25Binding = document.provenance?.safe25_transition_gap_reconciliation;
  if (safe25Binding?.path !== SAFE25_TRANSITIONS || safe25Binding?.sha256 !== safe25Sha256 || JSON.stringify(safe25Binding?.behavior_ids) !== JSON.stringify(safe25Ids) || JSON.stringify(safe25Binding?.excluded_behavior_ids) !== JSON.stringify(excluded47)) errors.push("safe25 ledger binding drift");
  if (safe4Raw !== `${JSON.stringify(canonical(safe4))}\n` || safe4SchemaRaw !== `${JSON.stringify(canonical(safe4Schema), null, 2)}\n`) errors.push("safe4 canonical bytes drift");
  const safe4Sha256 = require("node:crypto").createHash("sha256").update(safe4Raw).digest("hex");
  const safe4SchemaSha256 = require("node:crypto").createHash("sha256").update(safe4SchemaRaw).digest("hex");
  if (safe4Sha256 !== SAFE4_TRANSITIONS_SHA256 || safe4SchemaSha256 !== SAFE4_TRANSITIONS_SCHEMA_SHA256) errors.push("safe4 immutable bytes drift");
  errors.push(...validateConstSchema(safe4, safe4Schema).map((error) => `safe4 schema: ${error}`));
  const safe4Rows = Array.isArray(safe4.rows) ? safe4.rows : [], safe4Ids = safe4Rows.map((row) => row.behavior_id), safe4ById = new Map(safe4Rows.map((row,index) => [row.behavior_id,{row,index}]));
  const excluded43 = Object.values(safe4.excluded_partitions || {}).flat().sort();
  if (safe4.status !== "ACCEPTED_QA_INVENTORY_RECONCILIATION_NOT_PRODUCT_PASS" || safe4Rows.length !== 4 || new Set(safe4Ids).size !== 4 || excluded43.length !== 43 || new Set(excluded43).size !== 43 || safe4Ids.some((id) => excluded43.includes(id)) || JSON.stringify(excluded43) !== JSON.stringify([...currentUnclassifiedIds, ...safe15IdsPre, ...r1IdsPre].sort())) errors.push("safe4 membership/excluded43 drift");
  if (safe4.metrics_before?.inventory_classification?.numerator !== 124 || safe4.metrics_after?.inventory_classification?.numerator !== 128 || safe4.metrics_after?.P1?.numerator !== 90 || safe4.metrics_after?.unclassified !== 43 || safe4.unchanged_authority?.product_credit !== 0 || safe4.unchanged_authority?.runtime_credit !== 0) errors.push("safe4 counter/Product/runtime drift");
  for (const [index,row] of safe4Rows.entries()) { const ledgerRow=document.behaviors.find((x)=>x.behavior_id===row.behavior_id), sourceRecord=sourceIndex.rows?.[row.behavior_id]?.accepted_record, relation=sourceRecord?.safe4_transition_reconciliation; const requirement=resolvePointer(requirements,row.requirement_evidence?.pointer), decision=resolvePointer(productAcceptance,row.product_decision_pointer); if (!ledgerRow || !sourceRecord || ledgerRow.inventory?.classification!=="TERMINAL" || ledgerRow.inventory?.disposition!=="ACCEPTED_TRANSITION" || ledgerRow.inventory?.evidence!==`docs/knowledge/safe4-transition-reconciliation.json#/rows/${index}` || JSON.stringify(sourceRecord.inventory)!==JSON.stringify(ledgerRow.inventory)) errors.push(`safe4 synchronized ledger drift ${row.behavior_id}`); if (!relation || relation.artifact!==SAFE4_TRANSITIONS || relation.artifact_pointer!==`/rows/${index}` || JSON.stringify(canonical(Object.fromEntries(Object.entries(relation).filter(([key])=>!["artifact","artifact_pointer"].includes(key)))))!==JSON.stringify(canonical(row))) errors.push(`safe4 source relation drift ${row.behavior_id}`); if (!requirement || requirement.status!=="current" || !decision || row.from_state!==decision.from_state || row.action!==decision.user_action || row.to_state!==decision.to_state || row.classification!=="ACCEPTED_TRANSITION" || row.implementation_status!=="NOT_RUN" || row.product_verdict!=="NOT_ISSUED" || row.credit!==0) errors.push(`safe4 requirement/transition authority drift ${row.behavior_id}`); if (row.state_machine_evidence?.status!=="NO_CANONICAL_ENTRY" || row.state_machine_evidence?.pointer!==null || [row.behavior_id,row.from_state,row.to_state].some((token)=>JSON.stringify(stateMachines).includes(token))) errors.push(`safe4 NO_CANONICAL_ENTRY drift ${row.behavior_id}`); if (JSON.stringify(row.source_evidence?.refs)!==JSON.stringify(sourceRecord.source_evidence) || row.source_evidence?.sha!==sourceRecord.source_sha) errors.push(`safe4 source refs drift ${row.behavior_id}`); }
  const safe4Binding=document.provenance?.safe4_transition_reconciliation, sourceSafe4Binding=sourceIndex.provenance?.safe4_transition_reconciliation; if (safe4Binding?.path!==SAFE4_TRANSITIONS || safe4Binding?.sha256!==safe4Sha256 || JSON.stringify(safe4Binding?.behavior_ids)!==JSON.stringify(safe4Ids) || sourceSafe4Binding?.artifact!==SAFE4_TRANSITIONS || sourceSafe4Binding?.sha256!==safe4Sha256) errors.push("safe4 durable binding drift");
  if (safe4.provenance?.reviewed_package?.sha256!==SAFE4_PROVENANCE.package || safe4.provenance?.reviewed_schema?.sha256!==SAFE4_PROVENANCE.schema || safe4.provenance?.reviewed_manifest?.sha256!==SAFE4_PROVENANCE.manifest || safe4.provenance?.reviewed_adversarial_results?.sha256!==SAFE4_PROVENANCE.adversarial) errors.push("safe4 review provenance drift");
  if (safe15Raw !== `${JSON.stringify(canonical(safe15))}\n` || safe15SchemaRaw !== `${JSON.stringify(canonical(safe15Schema))}\n`) errors.push("safe15 canonical bytes drift");
  const safe15Sha = require("node:crypto").createHash("sha256").update(safe15Raw).digest("hex");
  const safe15SchemaSha = require("node:crypto").createHash("sha256").update(safe15SchemaRaw).digest("hex");
  if (safe15Sha !== SAFE15_SHA256 || safe15SchemaSha !== SAFE15_SCHEMA_SHA256) errors.push("safe15 immutable bytes drift");
  errors.push(...validateConstSchema(safe15, safe15Schema).map((error) => `safe15 schema: ${error}`));
  if (safe15Schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || safe15Schema.additionalProperties !== false) errors.push("safe15 closed schema drift");
  const safe15Rows = Array.isArray(safe15.rows) ? safe15.rows : [];
  const safe15Ids = safe15Rows.map(row => row.behavior_id);
  const excluded28 = (safe15.prior43_partition?.excluded || []).map((item) => item.behavior_id);
  if (safe15.status !== "ACCEPTED_QA_INVENTORY_RECONCILIATION_NOT_PRODUCT_PASS" || safe15Ids.length !== 15 || new Set(safe15Ids).size !== 15 || JSON.stringify(safe15Ids) !== JSON.stringify(safe15.membership) || excluded28.length !== 28 || JSON.stringify(excluded28) !== JSON.stringify([...currentUnclassifiedIds, ...r1IdsPre].sort()) || safe15.prior43_partition?.prior_unclassified_ids?.length !== 43) errors.push("safe15 membership/excluded28 drift");
  if (safe15Ids.filter((id) => id === "EF-AI-004").length !== 1 || !safe10.excluded_after_source_review?.["EF-AI-004"] || safe10.membership.includes("EF-AI-004")) errors.push("safe15 EF-AI-004 exclusion/double-count drift");
  if (safe15.metrics?.before?.inventory?.numerator !== 128 || safe15.metrics?.after?.inventory?.numerator !== 143 || safe15.metrics?.after?.inventory?.unclassified !== 28 || safe15.metrics?.delta?.inventory !== 15 || safe15.metrics?.delta?.product_credit !== 0 || safe15.metrics?.delta?.runtime_credit !== 0) errors.push("safe15 counter/Product/runtime drift");
  for (const [index,row] of safe15Rows.entries()) {
    const ledgerRow=document.behaviors.find(item=>item.behavior_id===row.behavior_id), sourceRecord=sourceIndex.rows?.[row.behavior_id]?.accepted_record, relation=sourceRecord?.safe15_aggregate_reconciliation;
    const expectedDisposition=row.classification==="ACCEPTED_TRANSITION"?"ACCEPTED_TRANSITION":row.classification==="ORACLE_REQUIRED"?"ORACLE_REQUIRED":"TESTABILITY_GAP";
    if (!ledgerRow || ledgerRow.inventory?.classification!=="TERMINAL" || ledgerRow.inventory?.disposition!==expectedDisposition || ledgerRow.inventory?.evidence!==`${SAFE15}#/rows/${index}` || JSON.stringify(sourceRecord?.inventory)!==JSON.stringify(ledgerRow.inventory)) errors.push(`safe15 synchronized ledger drift ${row.behavior_id}`);
    if (!relation || relation.artifact!==SAFE15 || relation.artifact_pointer!==`/rows/${index}` || relation.classification!==row.classification || relation.terminal_semantics!==row.terminal_semantics) errors.push(`safe15 source relation drift ${row.behavior_id}`);
    if (row.prior_classification!=="UNCLASSIFIED" || row.credit!==0 || row.runtime_credit!==0 || row.implementation_status!=="NOT_RUN" || row.product?.credit!==0 || row.product?.verdict!=="NOT_ISSUED" || !row.owner || !row.next_action || !row.residual_risk || !Array.isArray(row.source_refs) || row.source_refs.length===0) errors.push(`safe15 authority/semantic drift ${row.behavior_id}`);
  }
  const safe15Binding=document.provenance?.safe15_aggregate_reconciliation, sourceSafe15Binding=sourceIndex.provenance?.safe15_aggregate_reconciliation;
  if (safe15Binding?.path!==SAFE15 || safe15Binding?.sha256!==safe15Sha || safe15Binding?.schema_sha256!==safe15SchemaSha || JSON.stringify(safe15Binding?.behavior_ids)!==JSON.stringify(safe15Ids) || JSON.stringify(safe15Binding?.excluded_behavior_ids)!==JSON.stringify(excluded28) || sourceSafe15Binding?.artifact!==SAFE15 || sourceSafe15Binding?.sha256!==safe15Sha) errors.push("safe15 durable binding drift");
  if (safe15.review_provenance?.reviewed_package_sha256!==SAFE15_REVIEW.package || safe15.review_provenance?.reviewed_schema_sha256!==SAFE15_REVIEW.schema || safe15.review_provenance?.reviewed_manifest_sha256!==SAFE15_REVIEW.manifest || safe15.review_provenance?.reviewed_adversarial_sha256!==SAFE15_REVIEW.adversarial) errors.push("safe15 reviewed provenance drift");
  if (runtime29Raw !== `${JSON.stringify(canonical(runtime29))}\n` || runtime29SchemaRaw !== `${JSON.stringify(canonical(runtime29Schema), null, 2)}\n`) errors.push("runtime29 canonical bytes drift");
  const runtime29Sha256 = require("node:crypto").createHash("sha256").update(runtime29Raw).digest("hex");
  const runtime29SchemaSha256 = require("node:crypto").createHash("sha256").update(runtime29SchemaRaw).digest("hex");
  if (runtime29Sha256 !== RUNTIME29_MEMBERSHIP_SHA256 || runtime29SchemaSha256 !== RUNTIME29_MEMBERSHIP_SCHEMA_SHA256) errors.push("runtime29 immutable bytes drift");
  errors.push(...validateConstSchema(runtime29, runtime29Schema).map((error) => `runtime29 schema: ${error}`));
  if (runtime29Schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || runtime29Schema.additionalProperties !== false) errors.push("runtime29 closed schema drift");
  const runtime29Ids = runtime29.runtime_case_ids || [];
  const runtime29Parents = Object.keys(runtime29.parent_cardinalities || {});
  const allCases = new Map();
  for (const behavior of document.behaviors) for (const item of behavior.scenario.cases || []) allCases.set(item.case_id, { behavior, item });
  const accepted43IdSet = new Set((transitions.rows || []).map((row) => row.behavior_id));
  const accepted43CaseIdSet = new Set((accepted.rows || []).flatMap((row) => row.cases || []).map((item) => item.case_id));
  if (runtime29.status !== "ACCEPTED_QA_RUNTIME_MEMBERSHIP_NOT_RUNTIME_RESULT" || runtime29Ids.length !== 29 || new Set(runtime29Ids).size !== 29 || runtime29.rows?.length !== 29 || runtime29Parents.length !== 12 || runtime29Ids.some((id) => !allCases.has(id) || accepted43CaseIdSet.has(id)) || runtime29Parents.some((id) => accepted43IdSet.has(id) || id.includes("CURVE"))) errors.push("runtime29 exact membership/contamination drift");
  if (JSON.stringify(runtime29.contamination_proof?.accepted43_case_intersection) !== "[]" || JSON.stringify(runtime29.contamination_proof?.accepted43_parent_intersection) !== "[]" || JSON.stringify(runtime29.contamination_proof?.runtime_parent_curve_intersection) !== "[]" || runtime29.contamination_proof?.accepted43_curve_behavior_ids?.length !== 4) errors.push("runtime29 contamination proof drift");
  if (runtime29.membership_source?.checkpoint_denominator_frozen !== false || runtime29.authority?.denominator_policy_frozen !== false || runtime29.authority?.case_definitions_changed !== false || runtime29.authority?.inventory_changed !== false || runtime29.authority?.retrocredit_applied !== false || runtime29.authority?.runtime_executed_by_this_transfer !== false || runtime29.authority?.product_verdict_issued !== false) errors.push("runtime29 authority drift");
  if (runtime29.metrics?.before?.runtime_terminal_coverage?.numerator !== 0 || runtime29.metrics?.before?.runtime_terminal_coverage?.denominator !== 29 || JSON.stringify(runtime29.metrics.before) !== JSON.stringify(runtime29.metrics.after) || runtime29.metrics?.delta?.runtime_terminal_coverage !== 0 || runtime29.metrics?.delta?.product_credit !== 0 || runtime29.metrics?.product?.credit !== 0 || runtime29.metrics?.product?.pass !== false || runtime29.metrics?.product?.verdict !== "NOT_ISSUED" || document.metrics.runtime_terminal_coverage.numerator !== 5 || document.metrics.runtime_terminal_coverage.denominator !== 29 || document.product.credit !== 0 || document.product.pass !== false || document.product.verdict !== "NOT_ISSUED") errors.push("runtime29 historical snapshot/current successor/Product drift");
  if (runtime29.provenance?.reviewed_package?.sha256 !== RUNTIME29_REVIEW_PROVENANCE.package || runtime29.provenance?.reviewed_schema?.sha256 !== RUNTIME29_REVIEW_PROVENANCE.schema || runtime29.provenance?.reviewed_manifest?.sha256 !== RUNTIME29_REVIEW_PROVENANCE.manifest || runtime29.provenance?.reviewed_adversarial_results?.sha256 !== RUNTIME29_REVIEW_PROVENANCE.adversarial) errors.push("runtime29 reviewed provenance drift");
  const derivedParentCounts = {};
  for (const [index, row] of (runtime29.rows || []).entries()) {
    const found = allCases.get(row.case_id);
    if (!found || row.case_id !== runtime29Ids[index] || row.parent_behavior_id !== found.behavior.behavior_id || row.scenario_id !== found.item.scenario_id || row.risk !== found.behavior.risk || row.oracle_status !== found.behavior.scenario.oracle.status || row.ledger_runtime_applicable !== "UNKNOWN_MEMBERSHIP_AGGREGATE_29") errors.push(`runtime29 row relation drift ${row.case_id}`);
    derivedParentCounts[row.parent_behavior_id] = (derivedParentCounts[row.parent_behavior_id] || 0) + 1;
  }
  if (JSON.stringify(derivedParentCounts) !== JSON.stringify(runtime29.parent_cardinalities) || runtime29.counts?.runtime_cases !== 29 || runtime29.counts?.unique_runtime_cases !== 29 || runtime29.counts?.parents !== 12 || runtime29.counts?.p0_cases !== 7 || runtime29.counts?.p1_cases !== 22) errors.push("runtime29 parent/risk cardinality drift");
  for (const parentId of runtime29Parents) {
    const expectedCaseIds = runtime29.rows.filter((row) => row.parent_behavior_id === parentId).map((row) => row.case_id);
    const expectedPointers = runtime29.rows.map((row, index) => ({ row, pointer: `/rows/${index}` })).filter(({ row }) => row.parent_behavior_id === parentId).map(({ pointer }) => pointer);
    const ledgerRelation = document.behaviors.find((row) => row.behavior_id === parentId)?.runtime_case_membership;
    const sourceRelation = sourceIndex.rows?.[parentId]?.accepted_record?.runtime29_case_membership;
    const expectedRelation = { artifact: RUNTIME29_MEMBERSHIP, case_ids: expectedCaseIds, checkpoint_denominator_frozen: false, denominator_policy_frozen: false, product_credit: 0, row_pointers: expectedPointers, runtime_credit: 0 };
    if (JSON.stringify(ledgerRelation) !== JSON.stringify(expectedRelation) || JSON.stringify(sourceRelation) !== JSON.stringify(expectedRelation)) errors.push(`runtime29 backlink drift ${parentId}`);
  }
  const runtime29Binding = document.provenance?.runtime29_case_membership_reconciliation;
  const sourceRuntime29Binding = sourceIndex.provenance?.runtime29_case_membership_reconciliation;
  if (runtime29Binding?.path !== RUNTIME29_MEMBERSHIP || runtime29Binding?.sha256 !== runtime29Sha256 || JSON.stringify(runtime29Binding?.runtime_case_ids) !== JSON.stringify(runtime29Ids) || JSON.stringify(runtime29Binding?.parent_behavior_ids) !== JSON.stringify(runtime29Parents) || sourceRuntime29Binding?.artifact !== RUNTIME29_MEMBERSHIP || sourceRuntime29Binding?.sha256 !== runtime29Sha256 || JSON.stringify(sourceRuntime29Binding?.runtime_case_ids) !== JSON.stringify(runtime29Ids) || JSON.stringify(sourceRuntime29Binding?.parent_behavior_ids) !== JSON.stringify(runtime29Parents) || document.provenance?.runtime_membership !== "EXACT_29_CASE_IDS_DURABLE; denominator policy not frozen; runtime credit=0") errors.push("runtime29 durable binding drift");
  if (automation12Raw !== `${JSON.stringify(canonical(automation12))}\n` || automation12SchemaRaw !== `${JSON.stringify(canonical(automation12Schema), null, 2)}\n`) errors.push("automation12 canonical bytes drift");
  const automation12Sha = require("node:crypto").createHash("sha256").update(automation12Raw).digest("hex");
  const automation12SchemaSha = require("node:crypto").createHash("sha256").update(automation12SchemaRaw).digest("hex");
  if (automation12Sha !== AUTOMATION12_RECONCILIATION_SHA256 || automation12SchemaSha !== AUTOMATION12_RECONCILIATION_SCHEMA_SHA256) errors.push("automation12 immutable bytes drift");
  errors.push(...validateConstSchema(automation12, automation12Schema).map((error) => `automation12 schema: ${error}`));
  if (automation12Schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || automation12Schema.additionalProperties !== false || !automation12Schema.properties || JSON.stringify(Object.keys(automation12Schema.properties).sort()) !== JSON.stringify(Object.keys(automation12).sort())) errors.push("automation12 closed schema drift");
  const automation12Ids = automation12.membership?.behavior_ids || [];
  const automation12Cases = automation12.membership?.runtime_case_ids || [];
  const automation12Rows = automation12.rows || [];
  if (automation12.status !== "ACCEPTED_QA_AUTOMATION_MEMBERSHIP_ORACLE_RECONCILIATION_NOT_PRODUCT_PASS" || automation12Ids.length !== 12 || new Set(automation12Ids).size !== 12 || automation12Cases.length !== 29 || new Set(automation12Cases).size !== 29 || automation12Rows.length !== 12 || JSON.stringify(automation12Ids) !== JSON.stringify(runtime29Parents) || JSON.stringify(automation12Cases) !== JSON.stringify(runtime29Ids)) errors.push("automation12 exact12/exact29 membership drift");
  if (automation12.current_automation_credit?.behavior_id !== "DASH-ENV-001" || automation12.current_automation_credit?.classification !== "TESTABILITY_GAP" || automation12.current_automation_credit?.controller_bound !== true || automation12.current_automation_credit?.permanent_nodes !== 0 || automation12.current_automation_credit?.permanent_framework_identifier_hits?.length !== 0 || automation12.membership?.denominator_policy_frozen !== false) errors.push("automation12 numerator/framework/denominator authority drift");
  const unchangedNumber = (value) => ({ before: value, after: value, delta: 0 });
  const unchangedObject = (value) => ({ before: value, after: value, delta: Object.fromEntries(Object.keys(value).filter((key) => typeof value[key] === "number").map((key) => [key, 0])) });
  const automation12ClosedCounts = JSON.parse(JSON.stringify(document.closed_counts));
  automation12ClosedCounts.inventory = { TERMINAL: 143, UNCLASSIFIED: 28 };
  automation12ClosedCounts.inventory_by_priority = { P0: { denominator: 38, numerator: 36 }, P1: { denominator: 124, numerator: 98 }, P2: { denominator: 7, numerator: 7 }, P3: { denominator: 2, numerator: 2 } };
  const automation12Metrics = JSON.parse(JSON.stringify(document.metrics));
  automation12Metrics.automation_eligible_coverage = { denominator: 12, numerator: 1 };
  automation12Metrics.runtime_terminal_coverage = { denominator: 29, numerator: 0 };
  automation12Metrics.inventory_classification = { denominator: 171, numerator: 143 };
  automation12Metrics.powerpoint_qa_mapping = { denominator: 52, numerator: 26 };
  const expectedUnchanged = {
    ledger_commit: "0657113995fedf57280250b8ca03ad2c50f16187",
    closed_counts: {
      behaviors: unchangedNumber(automation12ClosedCounts.behaviors),
      scenarios: unchangedNumber(automation12ClosedCounts.scenarios),
      cases: unchangedNumber(automation12ClosedCounts.cases),
      inventory: unchangedObject(automation12ClosedCounts.inventory),
      inventory_by_priority: Object.fromEntries(Object.entries(automation12ClosedCounts.inventory_by_priority).map(([key, value]) => [key, { before: value, after: value, delta: 0 }])),
      linkage: unchangedObject(automation12ClosedCounts.linkage),
      oracle: unchangedObject(automation12ClosedCounts.oracle),
      powerpoint_applicable: unchangedNumber(automation12ClosedCounts.powerpoint_applicable),
      runtime_applicable: unchangedNumber(automation12ClosedCounts.runtime_applicable),
    },
    metrics: Object.fromEntries(Object.entries(automation12Metrics).map(([key, value]) => [key, { before: value, after: value, delta: 0 }])),
    product: { before: document.product, after: document.product, delta_credit: 0 },
    runtime_executed: false,
    permanent_node_credit: unchangedNumber(0),
  };
  if (JSON.stringify(canonical(automation12.unchanged_authority)) !== JSON.stringify(canonical(expectedUnchanged))) errors.push("automation12 full metric delta0 drift");
  if (JSON.stringify(canonical(automation12.provenance?.reviewed_package)) !== JSON.stringify(canonical(AUTOMATION12_REVIEW)) || automation12.safe_correction?.inherited_product_oracle_allowed !== false || automation12.safe_correction?.permanent_node_credit_allowed_now !== false || automation12.safe_correction?.transfer_metric_delta !== 0) errors.push("automation12 review/correction authority drift");
  for (const [index, row] of automation12Rows.entries()) {
    const ledgerRow = document.behaviors.find((item) => item.behavior_id === row.behavior_id);
    const acceptedRecord = sourceIndex.rows?.[row.behavior_id]?.accepted_record;
    const mismatch = ledgerRow?.scenario?.oracle?.status !== "UNKNOWN";
    const expectedDisposition = mismatch ? "CASE_ORACLE_AUTHORITY_OVERRIDES_SCENARIO_LABEL" : "NO_LABEL_CONFLICT";
    const relation = {accepted_case_credit_allowed:false,accepted_case_oracle_status:"UNKNOWN",artifact:AUTOMATION12_RECONCILIATION,artifact_pointer:`/rows/${index}`,behavior_id:row.behavior_id,case_ids:row.case_ids,correction_disposition:expectedDisposition,exact_case_oracle_authority:"accepted_record.nested_cases",scenario_id:row.scenario_id,scenario_label_descriptive_only:true,scenario_oracle_inheritance_allowed:false};
    if (!ledgerRow || !acceptedRecord || JSON.stringify(ledgerRow.automation12_oracle_reconciliation) !== JSON.stringify(relation) || JSON.stringify(acceptedRecord.automation12_oracle_reconciliation) !== JSON.stringify(relation)) errors.push(`automation12 synchronized backlink drift ${row.behavior_id}`);
    const efAuthAccepted = row.behavior_id === "EF-AUTH-001";
    const efAuth004CurrentSurface = row.behavior_id === "EF-AUTH-004";
    const nestedOracle = efAuthAccepted ? "PROVEN_EXPECTED" : efAuth004CurrentSurface ? "ORACLE_REQUIRED" : "UNKNOWN";
    const nestedCredit = efAuthAccepted;
    const nestedProvenance = efAuthAccepted ? "ACCEPTED_EXPLICIT_USER_AUTHORITY" : efAuth004CurrentSurface ? "ACCEPTED_QA_CURRENT_SURFACE_ARBITRATION" : "UNKNOWN";
    if (row.correction_disposition !== expectedDisposition || row.label_mismatch !== mismatch || row.inheritance_allowed !== false || acceptedRecord.product_oracle_status !== "UNKNOWN" || acceptedRecord.credit_allowed !== false || acceptedRecord.product_verdict_allowed !== false || acceptedRecord.provenance?.oracle !== "UNKNOWN" || Object.hasOwn(acceptedRecord, "product_verdict_boundary") || acceptedRecord.nested_cases?.length !== row.case_ids.length || acceptedRecord.nested_cases.some((item, caseIndex) => item.case_id !== row.case_ids[caseIndex] || item.product_oracle_status !== nestedOracle || item.provenance?.oracle !== nestedProvenance || item.credit_allowed !== nestedCredit || item.product_verdict_allowed !== nestedCredit || (efAuthAccepted && (item.immediate_credit_allowed !== false || item.scenario_oracle_inheritance !== false)))) errors.push(`automation12 exact-case oracle authority drift ${row.behavior_id}`);
  }
  const expectedAutomation12Binding = {artifact:AUTOMATION12_RECONCILIATION,artifact_sha256:automation12Sha,schema:AUTOMATION12_RECONCILIATION_SCHEMA,schema_sha256:automation12SchemaSha,reviewed_package:AUTOMATION12_REVIEW,behavior_ids:automation12Ids,runtime_case_ids:automation12Cases,automation_metric_delta:0,runtime_metric_delta:0,product_credit_delta:0};
  if (JSON.stringify(canonical(document.provenance?.automation12_membership_oracle_reconciliation)) !== JSON.stringify(canonical(expectedAutomation12Binding)) || JSON.stringify(canonical(sourceIndex.provenance?.automation12_membership_oracle_reconciliation)) !== JSON.stringify(canonical(expectedAutomation12Binding))) errors.push("automation12 durable provenance binding drift");
  if (JSON.stringify(transitions.product) !== JSON.stringify({ credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("accepted43 transitions product authority drift");
  const transitionRows = Array.isArray(transitions.rows) ? transitions.rows : [];
  const transitionById = new Map(transitionRows.map((row) => [row.behavior_id, row]));
  const promotedTransitionIds = transitionRows.filter((row) => row.classification !== "ORACLE_REQUIRED").map((row) => row.behavior_id).sort();
  if (transitionRows.length !== 43 || transitionById.size !== 43 || JSON.stringify([...transitionById.keys()].sort()) !== JSON.stringify((transitions.rows || []).map((row) => row.behavior_id).sort())) errors.push("accepted43 transitions closed membership drift");
  if (transitions.counts?.rows !== 43 || transitions.counts?.newly_classified !== 39 || transitions.counts?.terminal !== 30 || transitions.counts?.testability_gap !== 9 || transitions.counts?.oracle_required !== 4 || transitions.counts?.prior_inventory_numerator !== 50 || transitions.counts?.after_inventory_numerator !== 89 || transitions.counts?.denominator !== 171) errors.push("accepted43 transitions counter drift");
  const provenance = accepted.provenance || {};
  if (provenance.aggregate?.sha256 !== ACCEPTED43_PROVENANCE.aggregate || provenance.manifest?.sha256 !== ACCEPTED43_PROVENANCE.manifest || provenance.membership?.sha256 !== ACCEPTED43_PROVENANCE.membership || provenance.membership?.manifest_sha256 !== ACCEPTED43_PROVENANCE.membership_manifest) errors.push("accepted43 immutable provenance drift");
  if (JSON.stringify(accepted.product) !== JSON.stringify({ credit: 0, pass: false, verdict: "NOT_ISSUED" })) errors.push("accepted43 product authority drift");
  const acceptedRows = Array.isArray(accepted.rows) ? accepted.rows : [];
  const acceptedIds = acceptedRows.map((row) => row.behavior_id);
  const acceptedScenarioIds = new Set();
  const acceptedCaseIds = new Set();
  if (acceptedRows.length !== 43 || new Set(acceptedIds).size !== 43) errors.push("accepted43 closed membership drift");
  for (const row of acceptedRows) {
    if (!nonempty(row.scenario_id) || acceptedScenarioIds.has(row.scenario_id)) errors.push(`accepted43 duplicate/missing scenario ${row.behavior_id}`);
    acceptedScenarioIds.add(row.scenario_id);
    if (!Array.isArray(row.cases) || row.cases.length === 0) errors.push(`accepted43 missing cases ${row.behavior_id}`);
    for (const item of row.cases || []) {
      if (!nonempty(item.case_id) || acceptedCaseIds.has(item.case_id)) errors.push(`accepted43 duplicate/missing case ${item.case_id}`);
      acceptedCaseIds.add(item.case_id);
      if (!["unit", "component", "api", "ui", "e2e"].includes(item.primary_layer)) errors.push(`accepted43 invalid primary_layer ${item.case_id}`);
    }
    const expectedInventory = row.linkage?.status === "REUSE_REPLACE" ? "RETAIN_EXISTING_CLASSIFICATION" : "UNCLASSIFIED";
    if (row.oracle?.status !== "PROVEN_EXPECTED" || row.oracle?.implementation_status !== "NOT_RUN" || row.oracle?.product_implementation_pass !== false || row.inventory !== expectedInventory || row.product_verdict !== "NOT_ISSUED" || row.credit?.automation !== 0 || row.credit?.runtime !== 0 || row.credit?.product !== 0) errors.push(`accepted43 authority drift ${row.behavior_id}`);
    const ledgerRow = document.behaviors.find((item) => item.behavior_id === row.behavior_id);
    const sourceRow = sourceIndex.rows?.[row.behavior_id];
    if (!ledgerRow || !sourceRow) { errors.push(`accepted43 missing durable row ${row.behavior_id}`); continue; }
    const expectedCases = row.cases.map(({ case_id, primary_layer }) => ({ case_id, primary_layer }));
    const ledgerCases = ledgerRow.scenario.cases.map(({ case_id, primary_layer }) => ({ case_id, primary_layer }));
    const sourceCases = sourceRow.accepted_record?.scenario?.cases?.map(({ case_id, primary_layer }) => ({ case_id, primary_layer }));
    const transition = transitionById.get(row.behavior_id);
    const safe4Relation = safe4ById.get(row.behavior_id);
    const expectedInventoryClassification = safe4Relation ? "TERMINAL" : transition?.classification === "ORACLE_REQUIRED" ? "UNCLASSIFIED" : "TERMINAL";
    const expectedInventoryDisposition = safe4Relation ? "ACCEPTED_TRANSITION" : transition?.classification === "TESTABILITY_GAP" ? "TESTABILITY_GAP" : transition?.classification === "ORACLE_REQUIRED" ? "RETAIN" : "ACCEPTED_TRANSITION";
    const expectedInventoryEvidence = safe4Relation ? `docs/knowledge/safe4-transition-reconciliation.json#/rows/${safe4Relation.index}` : transition?.classification === "ORACLE_REQUIRED" ? "accepted design is not terminal inventory evidence" : `${ACCEPTED43_TRANSITIONS}#/rows/${row.behavior_id}`;
    if (!transition || transition.scenario_id !== row.scenario_id || transition.prior_inventory !== "UNCLASSIFIED" || transition.prior_cardinality !== 1 || transition.product_pass !== false || transition.credit !== 0 || transition.implementation_status !== "NOT_RUN") errors.push(`accepted43 transition relation drift ${row.behavior_id}`);
    if (!["TERMINAL", "TESTABILITY_GAP", "ORACLE_REQUIRED"].includes(transition?.classification)) errors.push(`accepted43 transition classification drift ${row.behavior_id}`);
    if (transition?.classification === "ORACLE_REQUIRED" && (transition.from_state !== "UNKNOWN_FROM" || transition.to_state !== "UNKNOWN_TO" || !nonempty(transition.blocker))) errors.push(`accepted43 unresolved transition drift ${row.behavior_id}`);
    if (transition?.classification !== "ORACLE_REQUIRED" && (!nonempty(transition.from_state) || !nonempty(transition.action) || !nonempty(transition.to_state))) errors.push(`accepted43 terminal transition drift ${row.behavior_id}`);
    if (ledgerRow.scenario.scenario_id !== row.scenario_id || JSON.stringify(ledgerCases) !== JSON.stringify(expectedCases) || ledgerRow.scenario.oracle.status !== row.oracle.status || ledgerRow.inventory.classification !== expectedInventoryClassification || ledgerRow.inventory.disposition !== expectedInventoryDisposition || ledgerRow.inventory.evidence !== expectedInventoryEvidence) errors.push(`accepted43 ledger relation drift ${row.behavior_id}`);
    const sourceRecord = sourceRow.accepted_record;
    if (sourceRow.origin?.artifact !== ACCEPTED43 || sourceRow.origin?.property !== `/rows/${row.behavior_id}` || sourceRow.origin?.sha256 !== acceptedSha256 || sourceRecord?.scenario?.scenario_id !== row.scenario_id || JSON.stringify(sourceCases) !== JSON.stringify(expectedCases) || sourceRecord?.scenario?.oracle?.status !== row.oracle.status || sourceRecord?.inventory?.classification !== expectedInventoryClassification || sourceRecord?.inventory?.disposition !== expectedInventoryDisposition || sourceRecord?.inventory?.evidence !== expectedInventoryEvidence) errors.push(`accepted43 source-index relation drift ${row.behavior_id}`);
    if (ledgerRow.powerpoint.applicability !== sourceRecord?.powerpoint?.applicability || ledgerRow.powerpoint.oracle_status !== sourceRecord?.powerpoint?.oracle_status) errors.push(`accepted43 PowerPoint relation drift ${row.behavior_id}`);
  }
  if (acceptedScenarioIds.size !== 43 || acceptedCaseIds.size !== 84 || accepted.after?.behaviors !== 171 || accepted.after?.scenarios !== 171 || accepted.after?.cases !== 315 || accepted.after?.oracle?.numerator !== 103 || accepted.after?.oracle?.denominator !== 171 || accepted.after?.inventory?.numerator !== 50 || accepted.after?.inventory?.denominator !== 171 || accepted.after?.powerpoint?.qa_mapping_numerator !== 25 || accepted.after?.powerpoint?.product_parity_numerator !== 0 || accepted.after?.powerpoint?.denominator !== 53) errors.push("accepted43 original design counters drift");
  if (document.provenance?.accepted43?.path !== ACCEPTED43 || document.provenance?.accepted43?.sha256 !== acceptedSha256 || JSON.stringify(document.provenance.accepted43.behavior_ids) !== JSON.stringify([...acceptedIds].sort())) errors.push("accepted43 ledger binding drift");
  const transitionBinding = document.provenance?.accepted43_transition_reconciliation;
  if (transitionBinding?.path !== ACCEPTED43_TRANSITIONS || transitionBinding?.package_sha256 !== ACCEPTED43_TRANSITIONS_PROVENANCE.package || transitionBinding?.manifest_sha256 !== ACCEPTED43_TRANSITIONS_PROVENANCE.manifest || JSON.stringify(transitionBinding?.behavior_ids) !== JSON.stringify([...acceptedIds].sort()) || JSON.stringify(transitionBinding?.terminal_behavior_ids) !== JSON.stringify(promotedTransitionIds)) errors.push("accepted43 transitions ledger binding drift");
  if (methodologyRaw !== `${JSON.stringify(canonical(methodology))}\n`) errors.push("PowerPoint methodology canonical bytes drift");
  if (methodologySchemaRaw !== `${JSON.stringify(canonical(methodologySchema), null, 2)}\n`) errors.push("PowerPoint methodology schema canonical bytes drift");
  errors.push(...validateConstSchema(methodology, methodologySchema).map((error) => `PowerPoint methodology schema: ${error}`));
  if (methodologySchema.$schema !== "https://json-schema.org/draft/2020-12/schema" || methodologySchema.additionalProperties !== false) errors.push("PowerPoint methodology schema authority drift");
  if (methodology.mapped_rows !== 0 || methodology.candidate_rows !== 8 || methodology.ambiguous_rows !== 25 || methodology.product_pass !== false || methodology.metric_change !== false) errors.push("PowerPoint methodology independent authority drift");
  if (methodology.source_contract?.sha256 !== PPT_SOURCE_CONTRACT_SHA256 || methodology.source_contract?.artifact !== "normalization-contract.json" || methodology.source_contract?.path !== "CodexCLI/.reports/baseline-renewal/current-cycle-2026-08-13/ppt-normalization-contract/normalization-contract.json") errors.push("PowerPoint methodology source contract drift");
  const forbiddenAuthorityFields = ["accepted_equivalence", "product_equivalence", "product_parity_accepted", "mapping_accepted"];
  if (forbiddenAuthorityFields.some((field) => Object.hasOwn(methodology, field))) errors.push("PowerPoint methodology authority overreach");
  if (pptRemainingRaw !== `${JSON.stringify(canonical(pptRemaining))}\n` || pptRemainingSchemaRaw !== `${JSON.stringify(canonical(pptRemainingSchema), null, 2)}\n`) errors.push("PPT remaining28 canonical bytes drift");
  const pptRemainingSha = require("node:crypto").createHash("sha256").update(pptRemainingRaw).digest("hex");
  const pptRemainingSchemaSha = require("node:crypto").createHash("sha256").update(pptRemainingSchemaRaw).digest("hex");
  if (pptRemainingSha !== PPT_REMAINING28_SHA256 || pptRemainingSchemaSha !== PPT_REMAINING28_SCHEMA_SHA256) errors.push("PPT remaining28 immutable bytes drift");
  errors.push(...validateConstSchema(pptRemaining, pptRemainingSchema).map((error) => `PPT remaining28 schema: ${error}`));
  if (pptRemainingSchema.$schema !== "https://json-schema.org/draft/2020-12/schema" || pptRemainingSchema.additionalProperties !== false) errors.push("PPT remaining28 closed schema drift");
  const pptRows = Array.isArray(pptRemaining.closed_set) ? pptRemaining.closed_set : [];
  const pptIds = pptRows.map((row) => row.behavior_id);
  const expectedPptIds = ["EF-CURVE-ANIMATION-PREVIEW-001", "PRA-TEXT-MODEL-CANDIDATE-001-AI-ACTIONS"];
  if (pptRemaining.status !== "ACCEPTED_QA_PPT_RECONCILIATION_NOT_PRODUCT_PASS" || JSON.stringify(pptIds) !== JSON.stringify(expectedPptIds) || new Set(pptIds).size !== 2 || pptRemaining.set_arithmetic?.before_remaining !== 28 || pptRemaining.set_arithmetic?.after_remaining !== 26 || pptRemaining.set_arithmetic?.remaining_legacy_row_ids?.length !== 26) errors.push("PPT remaining28 exact membership/count drift");
  const curve = pptRows[0];
  const ai = pptRows[1];
  const expectedRefs = ["PPT-REF-13-ANIMATION-ACTIONS", "PPT-REF-06-SHAPE-GEOMETRY", "PPT-REF-14-ROUNDTRIP"];
  if (curve?.disposition !== "QA_METHODOLOGY_ACCEPTED" || curve?.applicability !== "APPLICABLE" || curve?.qa_mapping_complete !== true || curve?.numerator_delta !== 1 || curve?.denominator_delta !== 0 || curve?.product_parity !== "ORACLE_REQUIRED" || curve?.product_execution !== "NOT_RUN" || curve?.profile?.profile_id !== "animation" || curve?.profile?.generic !== false || JSON.stringify(curve?.profile?.reference_ids) !== JSON.stringify(expectedRefs)) errors.push("PPT remaining28 curve profile/reference drift");
  if (curve?.profile?.tolerances?.geometry_emu_absolute !== 127 || curve?.profile?.tolerances?.rotation_degrees_absolute !== 0.01 || curve?.profile?.tolerances?.structural_metadata !== "EXACT_AFTER_NORMALIZATION" || curve?.profile?.tolerances?.timing !== "NO_UNIVERSAL_NUMERIC_TOLERANCE" || !curve?.profile?.timing_oracle?.includes("platform-tagged real PowerPoint ground truth")) errors.push("PPT remaining28 tolerance/timing overclaim");
  if (ai?.disposition !== "NOT_APPLICABLE" || ai?.applicability !== "NOT_APPLICABLE" || ai?.qa_mapping_complete !== false || ai?.numerator_delta !== 0 || ai?.denominator_delta !== -1 || ai?.product_parity !== "NOT_APPLICABLE" || ai?.product_execution !== "NOT_RUN" || ai?.exclusion?.coverage_owner !== "PRA-TEXT-MODEL-CANDIDATE-001-EXPORT-PPT" || !ai?.exclusion?.no_double_count?.includes("must not receive mapping credit or remain in the denominator")) errors.push("PPT remaining28 N/A/no-double-count drift");
  if (pptRemaining.metrics?.powerpoint_qa_mapping?.before?.numerator !== 25 || pptRemaining.metrics?.powerpoint_qa_mapping?.before?.denominator !== 53 || pptRemaining.metrics?.powerpoint_qa_mapping?.after?.numerator !== 26 || pptRemaining.metrics?.powerpoint_qa_mapping?.after?.denominator !== 52 || pptRemaining.metrics?.powerpoint_product_parity?.after?.numerator !== 0 || pptRemaining.metrics?.powerpoint_product_parity?.after?.denominator !== 52 || pptRemaining.authority?.product_credit !== 0 || pptRemaining.authority?.product_verdict !== "NOT_ISSUED" || pptRemaining.authority?.runtime !== "NOT_RUN") errors.push("PPT remaining28 metric/Product overclaim");
  const reviewed = pptRemaining.provenance || {};
  if (reviewed.reviewed_reconciliation?.sha256 !== PPT_REMAINING28_REVIEW.reconciliation || reviewed.reviewed_schema?.sha256 !== PPT_REMAINING28_REVIEW.schema || reviewed.reviewed_manifest?.sha256 !== PPT_REMAINING28_REVIEW.manifest || reviewed.reviewed_adversarial_results?.sha256 !== PPT_REMAINING28_REVIEW.adversarial || reviewed.source_inputs?.length !== 10) errors.push("PPT remaining28 provenance/source-ref drift");
  for (const [index, row] of pptRows.entries()) {
    const ledgerRow = document.behaviors.find((item) => item.behavior_id === row.behavior_id);
    const sourceRow = sourceIndex.rows?.[row.behavior_id]?.accepted_record;
    const relation = { applicability: row.applicability, artifact: PPT_REMAINING28, disposition: row.disposition, product_execution: row.product_execution, product_parity: row.product_parity, qa_mapping_complete: row.qa_mapping_complete, row_pointer: `/closed_set/${index}` };
    if (row.exclusion) Object.assign(relation, { coverage_owner: row.exclusion.coverage_owner, no_double_count: row.exclusion.no_double_count });
    if (!ledgerRow || !sourceRow || JSON.stringify(canonical(ledgerRow.powerpoint_reconciliation)) !== JSON.stringify(canonical(relation)) || JSON.stringify(canonical(sourceRow.powerpoint_reconciliation)) !== JSON.stringify(canonical(relation)) || ledgerRow.powerpoint.applicability !== row.applicability || sourceRow.powerpoint.applicability !== row.applicability || ledgerRow.powerpoint.oracle_status !== row.product_parity || sourceRow.powerpoint.oracle_status !== row.product_parity) errors.push(`PPT remaining28 synchronized backlink drift ${row.behavior_id}`);
  }
  if (!document.behaviors.some((row) => row.behavior_id === ai?.exclusion?.coverage_owner) || document.behaviors.find((row) => row.behavior_id === ai?.exclusion?.coverage_owner)?.powerpoint?.applicability === "NOT_APPLICABLE") errors.push("PPT remaining28 downstream coverage owner drift");
  const ledgerPptBinding = document.provenance?.ppt_remaining28_reconciliation;
  const sourcePptBinding = sourceIndex.provenance?.ppt_remaining28_reconciliation;
  if (ledgerPptBinding?.path !== PPT_REMAINING28 || ledgerPptBinding?.artifact !== PPT_REMAINING28 || ledgerPptBinding?.sha256 !== pptRemainingSha || sourcePptBinding?.artifact !== PPT_REMAINING28 || sourcePptBinding?.sha256 !== pptRemainingSha || JSON.stringify(ledgerPptBinding?.behavior_ids) !== JSON.stringify(expectedPptIds) || JSON.stringify(sourcePptBinding?.behavior_ids) !== JSON.stringify(expectedPptIds) || ledgerPptBinding?.legacy_remaining_row_ids?.length !== 26 || sourcePptBinding?.legacy_remaining_row_ids?.length !== 26) errors.push("PPT remaining28 durable binding drift");
  return errors;
}

function main() {
  const errors = validateFile();
  if (errors.length) {
    for (const error of errors) console.error(`BASELINE RENEWAL LEDGER ERROR: ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log("BASELINE RENEWAL LEDGER: PASS");
}

if (require.main === module) main();
module.exports = { canonical, load, validate, validateConstSchema, validateFile };
