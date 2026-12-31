const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { load, validate, validateFile } = require("../baseline-renewal-ledger.js");

const clone = (value) => JSON.parse(JSON.stringify(value));
const REQUIRED_FILES = ["baseline-renewal-source-index.json", "baseline-renewal-ledger.json", "powerpoint-normalization-methodology.json", "powerpoint-normalization-methodology.schema.json", "accepted43-design-linkage.json", "accepted43-design-linkage.schema.json", "accepted43-transition-reconciliation.json", "accepted43-transition-reconciliation.schema.json", "safe10-transition-reconciliation.json", "safe10-transition-reconciliation.schema.json", "safe25-transition-gap-reconciliation.json", "safe25-transition-gap-reconciliation.schema.json", "safe4-transition-reconciliation.json", "safe4-transition-reconciliation.schema.json", "safe15-aggregate-reconciliation.json", "safe15-aggregate-reconciliation.schema.json", "runtime29-membership-reconciliation.json", "runtime29-membership-reconciliation.schema.json", "automation12-membership-oracle-reconciliation.json", "automation12-membership-oracle-reconciliation.schema.json", "ppt-remaining28-reconciliation.json", "ppt-remaining28-reconciliation.schema.json", "r1-acceptance-reconciliation.json", "r1-acceptance-reconciliation.schema.json", "r1-user-acceptance-receipt.json", "r1-user-acceptance-receipt.schema.json"];
function copyRequiredFiles(target) {
  for (const name of REQUIRED_FILES) fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(target, name));
  for (const name of ["requirements.json", "product-requirement-acceptance.json"]) fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(target, name));
  const stateTarget = path.resolve(target, "../models/state-machines");
  fs.mkdirSync(stateTarget, { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, "../../docs/models/state-machines/state-machines.json"), path.join(stateTarget, "state-machines.json"));
}

test("принимает закрытую QA-базу 171/315", () => assert.deepEqual(validate(load()), []));

test("отклоняет отсутствие обязательного ledger", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "baseline-ledger-missing-"));
  assert.throws(() => validateFile(root), /ENOENT/);
});

test("отклоняет неканонические байты", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "baseline-ledger-bytes-"));
  const target = path.join(root, "docs", "knowledge", "baseline-renewal-ledger.json");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  copyRequiredFiles(path.dirname(target));
  fs.copyFileSync(
    path.resolve(__dirname, "../../docs/knowledge/baseline-renewal-source-index.json"),
    path.join(root, "docs", "knowledge", "baseline-renewal-source-index.json"),
  );
  fs.copyFileSync(
    path.resolve(__dirname, "../../docs/knowledge/powerpoint-normalization-methodology.json"),
    path.join(root, "docs", "knowledge", "powerpoint-normalization-methodology.json"),
  );
  fs.copyFileSync(
    path.resolve(__dirname, "../../docs/knowledge/powerpoint-normalization-methodology.schema.json"),
    path.join(root, "docs", "knowledge", "powerpoint-normalization-methodology.schema.json"),
  );
  fs.writeFileSync(target, `${JSON.stringify(load(), null, 2)}\n`);
  assert.match(validateFile(root).join("\n"), /canonical bytes drift/);
});

for (const [name, mutate, pattern] of [
  ["missing row", (d) => d.behaviors.pop(), /closed/],
  ["extra row", (d) => d.behaviors.push(clone(d.behaviors[0])), /duplicate|closed/],
  ["duplicate case", (d) => { d.behaviors[1].scenario.cases[0].case_id = d.behaviors[0].scenario.cases[0].case_id; }, /duplicate/],
  ["missing primary layer", (d) => { delete d.behaviors.find((r) => r.scenario.cases.some((c) => c.primary_layer)).scenario.cases[0].primary_layer; }, /const drift|primary_layer|canonical/],
  ["broken parent", (d) => { d.behaviors[0].scenario.cases[0].scenario_id = "BROKEN"; }, /broken case parent/],
  ["status drift", (d) => { d.behaviors[0].scenario.oracle.status = "ACCEPTED"; }, /invalid oracle/],
  ["count drift", (d) => { d.closed_counts.cases += 1; }, /closed_counts drift/],
  ["inventory status drift", (d) => { d.behaviors[0].inventory.classification = "PASS"; }, /invalid inventory/],
  ["inventory membership drift", (d) => { d.provenance.inventory_terminal_ids.pop(); }, /terminal inventory membership drift/],
  ["risk drift", (d) => { d.behaviors[0].risk = "P9"; }, /invalid risk/],
  ["metrics drift", (d) => { d.metrics.inventory_classification.numerator = 170; }, /metrics drift/],
  ["product verdict drift", (d) => { d.product.pass = true; }, /product verdict drift/],
]) test(`отклоняет ${name}`, () => { const d = clone(load()); mutate(d); assert.match(validate(d).join("\n"), pattern); });

for (const [name, mutate, pattern] of [
  ["scenario.testability.owner", (d) => { delete d.behaviors[0].scenario.testability.owner; }, /missing testability .* owner/],
  ["linkage.owner", (d) => { delete d.behaviors[0].linkage.owner; }, /missing linkage .* owner/],
  ["linkage.basis", (d) => { delete d.behaviors[0].linkage.basis; }, /invalid basis linkage/],
  ["INVENTED_PASS disposition", (d) => { d.behaviors[0].scenario.testability.disposition = "INVENTED_PASS"; }, /invalid testability disposition/],
  ["broken oracle evidence ref", (d) => { d.behaviors.find((row) => row.scenario.oracle.status === "PROVEN_EXPECTED").scenario.oracle.evidence_refs[0].property = "/missing"; }, /invalid basis oracle evidence/],
  ["invalid PPT oracle status", (d) => { d.behaviors[0].powerpoint.oracle_status = "PASS"; }, /invalid PowerPoint oracle status/],
]) test(`reviewer adversarial: отклоняет ${name}`, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "baseline-ledger-reviewer-"));
  const ledger = clone(load());
  mutate(ledger);
  const source = path.resolve(__dirname, "../../docs/knowledge/baseline-renewal-source-index.json");
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  fs.copyFileSync(source, path.join(target, "baseline-renewal-source-index.json"));
  for (const name of ["powerpoint-normalization-methodology.json", "powerpoint-normalization-methodology.schema.json"]) fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(target, name));
  fs.writeFileSync(path.join(target, "baseline-renewal-ledger.json"), `${JSON.stringify(ledger)}\n`);
  assert.match(validateFile(root).join("\n"), pattern);
});

test("отклоняет автоматическое принятие PowerPoint mapping", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ppt-methodology-reviewer-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  for (const name of ["baseline-renewal-source-index.json", "baseline-renewal-ledger.json", "powerpoint-normalization-methodology.json", "powerpoint-normalization-methodology.schema.json"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(target, name));
  }
  const file = path.join(target, "powerpoint-normalization-methodology.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.mapped_rows = 33;
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /PowerPoint methodology schema: .*mapped_rows const drift/);
});

test("отклоняет синхронную подмену PowerPoint methodology и const-schema", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ppt-methodology-synchronized-authority-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  for (const name of ["baseline-renewal-source-index.json", "baseline-renewal-ledger.json", "powerpoint-normalization-methodology.json", "powerpoint-normalization-methodology.schema.json"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(target, name));
  }
  const methodologyFile = path.join(target, "powerpoint-normalization-methodology.json");
  const schemaFile = path.join(target, "powerpoint-normalization-methodology.schema.json");
  const methodology = JSON.parse(fs.readFileSync(methodologyFile, "utf8"));
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  Object.assign(methodology, { mapped_rows: 33, candidate_rows: 0, ambiguous_rows: 0, product_pass: true, metric_change: true });
  Object.assign(schema.properties.mapped_rows, { const: 33 });
  Object.assign(schema.properties.candidate_rows, { const: 0 });
  Object.assign(schema.properties.ambiguous_rows, { const: 0 });
  Object.assign(schema.properties.product_pass, { const: true });
  Object.assign(schema.properties.metric_change, { const: true });
  fs.writeFileSync(methodologyFile, `${JSON.stringify(methodology)}\n`);
  fs.writeFileSync(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
  assert.match(validateFile(root).join("\n"), /PowerPoint methodology independent authority drift/);
});

for (const [name, mutate, pattern] of [
  ["rules", (d) => { delete d.rules.geometry; }, /missing geometry|const drift/],
  ["unlimited geometry", (d) => { d.rules.geometry = "Без ограничений"; }, /const drift/],
  ["source hash", (d) => { d.source_contract.sha256 = "0".repeat(64); }, /const drift|source contract drift/],
  ["open decisions", (d) => { d.open_decisions.pop(); }, /minItems|missing/],
  ["accepted equivalence", (d) => { d.accepted_equivalence = true; }, /unexpected accepted_equivalence|authority overreach/],
]) test(`PowerPoint methodology: отклоняет ${name}`, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ppt-methodology-integrity-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  for (const file of ["baseline-renewal-source-index.json", "baseline-renewal-ledger.json", "powerpoint-normalization-methodology.json", "powerpoint-normalization-methodology.schema.json"]) fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", file), path.join(target, file));
  const file = path.join(target, "powerpoint-normalization-methodology.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  mutate(value);
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), pattern);
});

test("accepted43: отклоняет file-only mutation", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accepted43-file-only-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  const file = path.join(target, "accepted43-design-linkage.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.rows[0].oracle.status = "UNKNOWN";
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /accepted43 immutable bytes drift|authority drift/);
});

test("accepted43: отклоняет синхронную подмену accepted43, ledger и source-index", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accepted43-synchronized-drift-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  const acceptedFile = path.join(target, "accepted43-design-linkage.json");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const accepted = JSON.parse(fs.readFileSync(acceptedFile, "utf8"));
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  const sourceIndex = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const id = accepted.rows[0].behavior_id;
  accepted.rows[0].scenario_id = "FORGED-SCENARIO";
  ledger.behaviors.find((row) => row.behavior_id === id).scenario.scenario_id = "FORGED-SCENARIO";
  sourceIndex.rows[id].accepted_record.scenario_id = "FORGED-SCENARIO";
  fs.writeFileSync(acceptedFile, `${JSON.stringify(accepted)}\n`);
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(sourceIndex)}\n`);
  assert.match(validateFile(root).join("\n"), /accepted43 immutable bytes drift|source index binding drift|invalid basis/);
});

test("accepted43 transitions: отклоняет file-only mutation", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accepted43-transitions-file-only-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  const file = path.join(target, "accepted43-transition-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.rows.find((row) => row.classification === "TERMINAL").action = "Подменённое действие";
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /accepted43 transitions schema: .*const drift|terminal transition drift/);
});

test("accepted43 transitions: отклоняет синхронную подмену artifact, ledger и source-index", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accepted43-transitions-synchronized-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  const transitionFile = path.join(target, "accepted43-transition-reconciliation.json");
  const schemaFile = path.join(target, "accepted43-transition-reconciliation.schema.json");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const transition = JSON.parse(fs.readFileSync(transitionFile, "utf8"));
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const row = transition.rows.find((item) => item.classification === "ORACLE_REQUIRED");
  row.classification = "TERMINAL";
  row.from_state = "FORGED_FROM";
  row.action = "FORGED_ACTION";
  row.to_state = "FORGED_TO";
  schema.properties.rows.const = transition.rows;
  const ledgerRow = ledger.behaviors.find((item) => item.behavior_id === row.behavior_id);
  ledgerRow.inventory = { classification: "TERMINAL", disposition: "ACCEPTED_TRANSITION", evidence: `docs/knowledge/accepted43-transition-reconciliation.json#/rows/${row.behavior_id}` };
  source.rows[row.behavior_id].accepted_record.inventory = clone(ledgerRow.inventory);
  fs.writeFileSync(transitionFile, `${JSON.stringify(transition)}\n`);
  fs.writeFileSync(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /accepted43 transitions counter drift|closed_counts drift|source index binding drift/);
});

test("accepted43 transitions: отклоняет двойной учёт и 40-ю promotion", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "accepted43-transitions-double-count-"));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  ledger.metrics.inventory_classification.numerator = 90;
  ledger.closed_counts.inventory = { TERMINAL: 90, UNCLASSIFIED: 81 };
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  assert.match(validateFile(root).join("\n"), /closed_counts drift|metrics drift/);
});

function createSafe10Fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  return { root, target };
}

test("safe10 transitions: отклоняет file-only подмену transition", () => {
  const { root, target } = createSafe10Fixture("safe10-file-only-");
  const file = path.join(target, "safe10-transition-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.rows[0].action = "FORGED_ACTION";
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /safe10 immutable bytes drift|safe10 transitions schema: .*const drift/);
});

test("safe10 transitions: отклоняет синхронную подмену artifact, schema, ledger и source-index", () => {
  const { root, target } = createSafe10Fixture("safe10-synchronized-");
  const artifactFile = path.join(target, "safe10-transition-reconciliation.json");
  const schemaFile = path.join(target, "safe10-transition-reconciliation.schema.json");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf8"));
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const row = artifact.rows[0];
  row.action = "SYNCHRONIZED_FORGED_ACTION";
  schema.properties.rows.const = artifact.rows;
  source.rows[row.behavior_id].accepted_record.safe10_transition.action = row.action;
  ledger.behaviors.find((item) => item.behavior_id === row.behavior_id).inventory.disposition = row.transition_classification;
  fs.writeFileSync(artifactFile, `${JSON.stringify(artifact)}\n`);
  fs.writeFileSync(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /safe10 immutable bytes drift/);
});

test("safe10 transitions: отклоняет drift полного partition accepted source refs", () => {
  const { root, target } = createSafe10Fixture("safe10-source-partition-");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const row = Object.values(source.rows).find((item) => item.accepted_record?.safe10_transition?.resolved_source_refs?.length > 1);
  row.accepted_record.safe10_transition.resolved_source_refs.pop();
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /safe10 source partition\/provenance drift/);
});

test("safe10 transitions: отклоняет включение исключённого EF-AI-004", () => {
  const { root, target } = createSafe10Fixture("safe10-ef-ai-004-");
  const artifactFile = path.join(target, "safe10-transition-reconciliation.json");
  const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf8"));
  artifact.membership[9] = "EF-AI-004";
  artifact.rows[9].behavior_id = "EF-AI-004";
  fs.writeFileSync(artifactFile, `${JSON.stringify(artifact)}\n`);
  assert.match(validateFile(root).join("\n"), /safe10 exclusion\/double-count drift|safe10 immutable bytes drift/);
});

test("safe10 transitions: отклоняет двойной учёт EF-NUM", () => {
  const { root, target } = createSafe10Fixture("safe10-ef-num-double-count-");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  ledger.metrics.inventory_classification.numerator = 101;
  ledger.closed_counts.inventory = { TERMINAL: 101, UNCLASSIFIED: 70 };
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  assert.match(validateFile(root).join("\n"), /closed_counts drift|metrics drift/);
});

function createSafe25Fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  return { root, target };
}

test("safe25: отклоняет file-only подмену UNKNOWN action", () => {
  const { root, target } = createSafe25Fixture("safe25-file-only-");
  const file = path.join(target, "safe25-transition-gap-reconciliation.json");
  const artifact = JSON.parse(fs.readFileSync(file, "utf8"));
  artifact.rows[0].action = "FORGED_ACTION";
  fs.writeFileSync(file, `${JSON.stringify(artifact)}\n`);
  assert.match(validateFile(root).join("\n"), /safe25 immutable bytes drift|safe25 schema: .*const drift|UNKNOWN gap semantics drift/);
});

test("safe25: отклоняет синхронную подмену artifact, schema и source-index", () => {
  const { root, target } = createSafe25Fixture("safe25-synchronized-");
  const artifactFile = path.join(target, "safe25-transition-gap-reconciliation.json");
  const schemaFile = path.join(target, "safe25-transition-gap-reconciliation.schema.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf8"));
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  artifact.rows[0].action = "SYNCHRONIZED_FORGED_ACTION";
  schema.properties.rows.prefixItems[0].properties.action.const = artifact.rows[0].action;
  source.rows[artifact.rows[0].behavior_id].accepted_record.public_or_source_action = artifact.rows[0].action;
  source.rows[artifact.rows[0].behavior_id].accepted_record.safe25_transition_gap.action = artifact.rows[0].action;
  fs.writeFileSync(artifactFile, `${JSON.stringify(artifact)}\n`);
  fs.writeFileSync(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /safe25 immutable bytes drift/);
});

test("safe25: отклоняет расширение exact47 exclusion", () => {
  const { root, target } = createSafe25Fixture("safe25-excluded47-");
  const file = path.join(target, "safe25-transition-gap-reconciliation.json");
  const artifact = JSON.parse(fs.readFileSync(file, "utf8"));
  artifact.excluded_partitions.SAFE10_SOURCE_EXCLUSION.push("EF-CANVAS-002");
  fs.writeFileSync(file, `${JSON.stringify(artifact)}\n`);
  assert.match(validateFile(root).join("\n"), /safe25 membership\/excluded47\/terminal99 drift|safe25 immutable bytes drift/);
});

test("safe25: отклоняет overlap с prior terminal99", () => {
  const { root, target } = createSafe25Fixture("safe25-terminal99-overlap-");
  const file = path.join(target, "safe25-transition-gap-reconciliation.json");
  const artifact = JSON.parse(fs.readFileSync(file, "utf8"));
  artifact.membership[0] = "EF-AI-001";
  artifact.rows[0].behavior_id = "EF-AI-001";
  fs.writeFileSync(file, `${JSON.stringify(artifact)}\n`);
  assert.match(validateFile(root).join("\n"), /safe25 membership\/excluded47\/terminal99 drift|safe25 immutable bytes drift/);
});

test("safe25: отклоняет pointer и owner drift", () => {
  const { root, target } = createSafe25Fixture("safe25-pointer-owner-");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const relation = source.rows["EF-CANVAS-002"].accepted_record.safe25_transition_gap;
  relation.pointers.owner = "/rows/EF-CANVAS-003/accepted_record/owner";
  relation.owner = "FORGED_OWNER";
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /safe25 source relation drift|source index binding drift/);
});

function createSafe4Fixture(prefix) { const root=fs.mkdtempSync(path.join(os.tmpdir(),prefix)),target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);fs.mkdirSync(path.join(root,"docs","models","state-machines"),{recursive:true});for(const f of ["requirements.json","product-requirement-acceptance.json"])fs.copyFileSync(path.resolve(__dirname,"../../docs/knowledge",f),path.join(target,f));fs.copyFileSync(path.resolve(__dirname,"../../docs/models/state-machines/state-machines.json"),path.join(root,"docs","models","state-machines","state-machines.json"));return{root,target};}
for (const [name,mutate,pattern] of [["file-only",(a)=>a.rows[0].action="FORGED",/safe4 immutable|safe4 schema|authority drift/],["excluded43",(a)=>a.excluded_partitions.SAFE10_SOURCE_EXCLUSION.push("EF-GROUP-FONT-PANEL-001"),/membership\/excluded43|immutable/],["NO_CANONICAL_ENTRY",(a)=>{a.rows[0].state_machine_evidence.status="RESOLVED";a.rows[0].state_machine_evidence.pointer="/flows/0"},/NO_CANONICAL_ENTRY|immutable/],["Product overclaim",(a)=>a.unchanged_authority.product_credit=1,/counter\/Product\/runtime|immutable/]]) test(`safe4: отклоняет ${name}`,()=>{const{root,target}=createSafe4Fixture("safe4-");const f=path.join(target,"safe4-transition-reconciliation.json"),a=JSON.parse(fs.readFileSync(f));mutate(a);fs.writeFileSync(f,`${JSON.stringify(a)}\n`);assert.match(validateFile(root).join("\n"),pattern);});
test("safe4: отклоняет synchronized artifact/schema/source drift",()=>{const{root,target}=createSafe4Fixture("safe4-sync-");const af=path.join(target,"safe4-transition-reconciliation.json"),sf=path.join(target,"safe4-transition-reconciliation.schema.json"),xf=path.join(target,"baseline-renewal-source-index.json");const a=JSON.parse(fs.readFileSync(af)),s=JSON.parse(fs.readFileSync(sf)),x=JSON.parse(fs.readFileSync(xf)),id=a.rows[0].behavior_id;a.rows[0].action="FORGED";s.properties.rows.prefixItems[0].properties.action.const="FORGED";x.rows[id].accepted_record.safe4_transition_reconciliation.action="FORGED";fs.writeFileSync(af,`${JSON.stringify(a)}\n`);fs.writeFileSync(sf,`${JSON.stringify(s,null,2)}\n`);fs.writeFileSync(xf,`${JSON.stringify(x)}\n`);assert.match(validateFile(root).join("\n"),/safe4 immutable|requirement\/transition|source index binding/);});

function createRuntime29Fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  return { root, target };
}

test("runtime29: принимает exact29 membership без retrocredit", () => {
  assert.deepEqual(validateFile(path.resolve(__dirname, "../..")), []);
});

test("runtime29: отклоняет drop и duplicate case ID", () => {
  for (const mode of ["drop", "duplicate"]) {
    const { root, target } = createRuntime29Fixture(`runtime29-${mode}-`);
    const file = path.join(target, "runtime29-membership-reconciliation.json");
    const value = JSON.parse(fs.readFileSync(file, "utf8"));
    if (mode === "drop") value.runtime_case_ids.pop();
    else value.runtime_case_ids[1] = value.runtime_case_ids[0];
    fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
    assert.match(validateFile(root).join("\n"), /runtime29 immutable bytes drift|runtime29 schema:|runtime29 exact membership/);
  }
});

test("runtime29: отклоняет parent backlink drift", () => {
  const { root, target } = createRuntime29Fixture("runtime29-backlink-");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  ledger.behaviors.find((row) => row.behavior_id === "DASH-AUTH-001").runtime_case_membership.case_ids.pop();
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  assert.match(validateFile(root).join("\n"), /runtime29 backlink drift/);
});

test("runtime29: отклоняет denominator freeze и retrocredit", () => {
  const { root, target } = createRuntime29Fixture("runtime29-credit-");
  const file = path.join(target, "runtime29-membership-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.authority.denominator_policy_frozen = true;
  value.metrics.after.runtime_terminal_coverage.numerator = 1;
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /runtime29 immutable bytes drift|runtime29 schema:|runtime29 authority drift|runtime29 retrocredit/);
});

test("runtime29: отклоняет accepted43 и curve contamination", () => {
  const { root, target } = createRuntime29Fixture("runtime29-contamination-");
  const file = path.join(target, "runtime29-membership-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  value.parent_cardinalities["EF-CURVE-ANIMATION-PREVIEW-001"] = 1;
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), /runtime29 immutable bytes drift|runtime29 schema:|runtime29 exact membership/);
});

test("automation12: принимает exact12/exact29 без нового automation/runtime/Product credit", () => {
  assert.deepEqual(validateFile(path.resolve(__dirname, "../..")), []);
});

for (const [name, mutate, pattern] of [
  ["correction disposition", (d) => { d.rows[3].correction_disposition = "NO_LABEL_CONFLICT"; }, /automation12 immutable|automation12 schema|correction/],
  ["full metric delta", (d) => { d.unchanged_authority.metrics.automation_eligible_coverage.after.numerator = 2; }, /automation12 immutable|automation12 schema|metric delta0/],
  ["framework hit overclaim", (d) => { d.current_automation_credit.permanent_framework_identifier_hits.push("fake:1:HIT"); }, /automation12 immutable|automation12 schema|framework/],
]) test(`automation12: отклоняет ${name}`, () => {
  const { root, target } = createRuntime29Fixture("automation12-artifact-");
  const file = path.join(target, "automation12-membership-oracle-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  mutate(value);
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), pattern);
});

test("automation12: отклоняет scenario-oracle inheritance в exact case", () => {
  const { root, target } = createRuntime29Fixture("automation12-inheritance-");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const accepted = source.rows["EF-AUTH-001"].accepted_record;
  accepted.nested_cases[0].scenario_oracle_inheritance = true;
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /source index binding|automation12 exact-case oracle authority/);
});

test("automation12: отклоняет synchronized ledger/source backlink drift", () => {
  const { root, target } = createRuntime29Fixture("automation12-backlink-");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  ledger.behaviors.find((row) => row.behavior_id === "EF-AUTH-001").automation12_oracle_reconciliation.scenario_oracle_inheritance_allowed = true;
  source.rows["EF-AUTH-001"].accepted_record.automation12_oracle_reconciliation.scenario_oracle_inheritance_allowed = true;
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /source index binding|automation12 synchronized backlink/);
});

function createPptRemaining28Fixture(prefix) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const target = path.join(root, "docs", "knowledge");
  fs.mkdirSync(target, { recursive: true });
  copyRequiredFiles(target);
  return { root, target };
}

test("PPT remaining28: принимает exact2 durable reconciliation", () => assert.deepEqual(validateFile(path.resolve(__dirname, "../..")), []));

for (const [name, mutate, pattern] of [
  ["membership", (d) => d.closed_set.pop(), /exact membership|immutable|schema/],
  ["count", (d) => { d.set_arithmetic.after_remaining = 27; }, /exact membership|immutable|schema/],
  ["generic profile", (d) => { d.closed_set[0].profile.generic = true; }, /curve profile|immutable|schema/],
  ["reference", (d) => { d.closed_set[0].profile.reference_ids[0] = "INVENTED"; }, /profile\/reference|immutable|schema/],
  ["tolerance", (d) => { d.closed_set[0].profile.tolerances.timing = "100ms"; }, /tolerance\/timing|immutable|schema/],
  ["N-A double-count", (d) => { d.closed_set[1].numerator_delta = 1; }, /N\/A\/no-double-count|immutable|schema/],
  ["Product overclaim", (d) => { d.authority.product_credit = 1; }, /metric\/Product overclaim|immutable|schema/],
]) test(`PPT remaining28: отклоняет ${name}`, () => {
  const { root, target } = createPptRemaining28Fixture("ppt-remaining28-");
  const file = path.join(target, "ppt-remaining28-reconciliation.json");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  mutate(value);
  fs.writeFileSync(file, `${JSON.stringify(value)}\n`);
  assert.match(validateFile(root).join("\n"), pattern);
});

test("PPT remaining28: отклоняет synchronized artifact/schema/backlink drift", () => {
  const { root, target } = createPptRemaining28Fixture("ppt-remaining28-sync-");
  const artifactFile = path.join(target, "ppt-remaining28-reconciliation.json");
  const schemaFile = path.join(target, "ppt-remaining28-reconciliation.schema.json");
  const ledgerFile = path.join(target, "baseline-renewal-ledger.json");
  const sourceFile = path.join(target, "baseline-renewal-source-index.json");
  const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf8"));
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  const ledger = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  const source = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  artifact.closed_set[0].product_parity = "MATCH";
  schema.properties.closed_set.prefixItems[0].properties.product_parity.const = "MATCH";
  ledger.behaviors.find((row) => row.behavior_id === artifact.closed_set[0].behavior_id).powerpoint_reconciliation.product_parity = "MATCH";
  source.rows[artifact.closed_set[0].behavior_id].accepted_record.powerpoint_reconciliation.product_parity = "MATCH";
  fs.writeFileSync(artifactFile, `${JSON.stringify(artifact)}\n`);
  fs.writeFileSync(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
  fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger)}\n`);
  fs.writeFileSync(sourceFile, `${JSON.stringify(source)}\n`);
  assert.match(validateFile(root).join("\n"), /immutable bytes drift|curve profile\/reference drift|metric\/Product overclaim/);
});

test("safe15: принимает durable exact15 relation", () => assert.deepEqual(validateFile(), []));

test("safe15: отклоняет file-only semantic mutation", () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"safe15-file-only-")), target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);
  const file=path.join(target,"safe15-aggregate-reconciliation.json"), value=JSON.parse(fs.readFileSync(file,"utf8"));value.rows[0].action="FORGED_ACTION";fs.writeFileSync(file,JSON.stringify(value)+"\n");
  assert.match(validateFile(root).join("\n"),/safe15 immutable bytes drift|safe15 schema/);
});

test("safe15: отклоняет synchronized artifact/schema/ledger/source drift", () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"safe15-sync-")), target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);
  const af=path.join(target,"safe15-aggregate-reconciliation.json"), sf=path.join(target,"safe15-aggregate-reconciliation.schema.json"), lf=path.join(target,"baseline-renewal-ledger.json"), ix=path.join(target,"baseline-renewal-source-index.json");
  const a=JSON.parse(fs.readFileSync(af,"utf8")), sc=JSON.parse(fs.readFileSync(sf,"utf8")), l=JSON.parse(fs.readFileSync(lf,"utf8")), x=JSON.parse(fs.readFileSync(ix,"utf8"));
  const row=a.rows[0];row.classification="ORACLE_REQUIRED";sc.properties.rows.const=a.rows;l.behaviors.find(v=>v.behavior_id===row.behavior_id).inventory.disposition="ORACLE_REQUIRED";x.rows[row.behavior_id].accepted_record.inventory.disposition="ORACLE_REQUIRED";x.rows[row.behavior_id].accepted_record.safe15_aggregate_reconciliation.classification="ORACLE_REQUIRED";
  fs.writeFileSync(af,JSON.stringify(a)+"\n");fs.writeFileSync(sf,JSON.stringify(sc)+"\n");fs.writeFileSync(lf,JSON.stringify(l)+"\n");fs.writeFileSync(ix,JSON.stringify(x)+"\n");
  assert.match(validateFile(root).join("\n"),/safe15 immutable bytes drift|invalid basis|durable binding drift/);
});

test("safe15: отклоняет excluded28 promotion и Product runtime overclaim", () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"safe15-overclaim-")), target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);
  const lf=path.join(target,"baseline-renewal-ledger.json"), l=JSON.parse(fs.readFileSync(lf,"utf8"));const row=l.behaviors.find(v=>v.behavior_id==="DASH-AUTH-002");row.inventory.classification="TERMINAL";l.metrics.runtime_terminal_coverage.numerator=1;l.product.credit=1;l.product.pass=true;fs.writeFileSync(lf,JSON.stringify(l)+"\n");
  assert.match(validateFile(root).join("\n"),/closed_counts drift|metrics drift|product verdict drift|safe15 membership/);
});

test("safe15: отклоняет source ref drop", () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"safe15-source-drop-")), target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);const f=path.join(target,"safe15-aggregate-reconciliation.json"),a=JSON.parse(fs.readFileSync(f,"utf8"));a.rows[0].source_refs.pop();fs.writeFileSync(f,JSON.stringify(a)+"\n");assert.match(validateFile(root).join("\n"),/safe15 immutable bytes drift|safe15 schema/);
});
test("safe15: отклоняет EF-AI-004 double-count membership", () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"safe15-ai-double-")), target=path.join(root,"docs","knowledge");fs.mkdirSync(target,{recursive:true});copyRequiredFiles(target);const f=path.join(target,"safe15-aggregate-reconciliation.json"),a=JSON.parse(fs.readFileSync(f,"utf8"));a.membership.push("EF-AI-004");fs.writeFileSync(f,JSON.stringify(a)+"\n");assert.match(validateFile(root).join("\n"),/safe15 immutable bytes drift|safe15 schema|membership/);
});
