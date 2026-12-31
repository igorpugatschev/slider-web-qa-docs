const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const {
  buildLegacyReconciliationInventory,
  collectFromSliderAutotests,
  loadSliderAutotestsEvidence,
  runChecks,
  validateLegacyReconciliationInventory,
} = require("../check-qa-docs.js");
const { renderCatalog } = require("../state-machine-catalog.js");

const CHAINS = [
  ["UNDO-HEADER", "test_editor_text_blocks_header_undo_redo_after_blur_restores_text_content"],
  ["UNDO-KEYBOARD", "test_editor_text_blocks_keyboard_undo_redo_after_blur_restores_text_content"],
  ["EDIT-PERSISTENCE", "test_editor_text_blocks_blur_save_keeps_text_content"],
  ["RELOAD-PERSISTENCE", "test_editor_text_blocks_blur_save_and_reload_keep_text_content"],
];

function write(root, file, content) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

test("legacy reconciliation inventory is content-addressed and detects growth", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-docs-legacy-inventory-"));
  write(root, "docs/knowledge/sample-reconciliation.json", "{}\n");
  write(root, "docs/knowledge/sample-reconciliation.schema.json", "{}\n");
  write(root, "scripts/sample-reconciliation.js", "\n");
  write(root, "scripts/tests/sample-reconciliation.test.js", "\n");

  const baseline = buildLegacyReconciliationInventory(root);
  assert.equal(baseline.file_count, 4);
  assert.equal(baseline.group_count, 1);
  assert.equal(baseline.complete_package_count, 1);

  write(root, "docs/knowledge/new-acceptance.json", "{}\n");
  const changed = buildLegacyReconciliationInventory(root);
  assert.equal(changed.file_count, 5);
  assert.notEqual(changed.paths_sha256, baseline.paths_sha256);
});

test("legacy reconciliation file without frozen contract is rejected", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-docs-legacy-contract-"));
  write(root, "docs/knowledge/sample-reconciliation.json", "{}\n");
  const result = validateLegacyReconciliationInventory(root);
  assert.match(result.errors[0], /require a frozen inventory contract/);
});

test("legacy reconciliation migration partition cannot be rewritten", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-docs-legacy-partition-"));
  write(
    root,
    "contracts/legacy-reconciliation-inventory.json",
    `${JSON.stringify({
      schema_version: 1,
      policy: "frozen_compatibility_layer",
      new_task_specific_packages_allowed: false,
      inventory: buildLegacyReconciliationInventory(root),
      canonical_migration: {
        unique_stable_ids: 234,
        present_in_canonical_ledgers: 41,
        not_yet_classified_in_canonical_ledgers: 193,
        deletion_allowed: false,
      },
    })}\n`,
  );
  const result = validateLegacyReconciliationInventory(root);
  assert.match(result.errors[0], /233\/40\/193 partition/);
});

function walkMarkdown(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return walkMarkdown(target);
    return entry.isFile() && entry.name.endsWith(".md") ? [target] : [];
  });
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    ...options,
  });
  assert.equal(
    result.status,
    0,
    `${command} ${args.join(" ")} failed:\n${result.stdout}\n${result.stderr}`,
  );
  return result;
}

function writeFakePython(root, nodeid) {
  const python = path.join(root, ".venv", "bin", "python");
  fs.mkdirSync(path.dirname(python), { recursive: true });
  fs.writeFileSync(python, `#!/bin/sh\nprintf '%s\\n' '${nodeid}'\n`);
  fs.chmodSync(python, 0o755);
  return python;
}

function makeLinkedWorktree() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "slider-autotests-linked-venv-"));
  const repository = path.join(root, "slider-autotests");
  const worktree = path.join(root, "slider-autotests-worktree");
  fs.mkdirSync(repository);
  run("git", ["init", "-q", repository]);
  run("git", ["-C", repository, "config", "user.email", "qa@example.test"]);
  run("git", ["-C", repository, "config", "user.name", "QA Tests"]);
  write(repository, "README.md", "fixture\n");
  run("git", ["-C", repository, "add", "README.md"]);
  run("git", ["-C", repository, "commit", "-qm", "fixture"]);
  run("git", ["-C", repository, "worktree", "add", "-q", "-b", "qa-check", worktree]);
  return { repository, worktree };
}

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-docs-check-"));
  fs.mkdirSync(path.join(root, "contracts"), { recursive: true });
  fs.mkdirSync(path.join(root, "docs", "knowledge"), { recursive: true });
  fs.copyFileSync(
    path.resolve(__dirname, "../../.context-artifacts.json"),
    path.join(root, ".context-artifacts.json"),
  );
  fs.copyFileSync(
    path.resolve(__dirname, "../../contracts/qa-knowledge-retrieval-benchmark.json"),
    path.join(root, "contracts", "qa-knowledge-retrieval-benchmark.json"),
  );
  fs.copyFileSync(
    path.resolve(__dirname, "../../docs/knowledge/baseline-renewal-ledger.json"),
    path.join(root, "docs", "knowledge", "baseline-renewal-ledger.json"),
  );
  for (const name of ["product-requirement-acceptance.json", "product-requirement-acceptance.schema.json", "requirements.json"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(root, "docs", "knowledge", name));
  }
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
  for (const name of [
    "accepted43-design-linkage.json",
    "accepted43-design-linkage.schema.json",
    "accepted43-transition-reconciliation.json",
    "accepted43-transition-reconciliation.schema.json",
    "safe10-transition-reconciliation.json",
    "safe10-transition-reconciliation.schema.json",
    "safe25-transition-gap-reconciliation.json",
    "safe25-transition-gap-reconciliation.schema.json",
    "safe4-transition-reconciliation.json",
    "safe4-transition-reconciliation.schema.json",
    "safe15-aggregate-reconciliation.json",
    "safe15-aggregate-reconciliation.schema.json",
    "runtime29-membership-reconciliation.json",
    "runtime29-membership-reconciliation.schema.json",
    "automation12-membership-oracle-reconciliation.json",
    "automation12-membership-oracle-reconciliation.schema.json",
    "ppt-remaining28-reconciliation.json",
    "ppt-remaining28-reconciliation.schema.json",
    "r1-acceptance-reconciliation.json",
    "r1-acceptance-reconciliation.schema.json",
    "r1-user-acceptance-receipt.json",
    "r1-user-acceptance-receipt.schema.json",
    "ef-auth-001-oracle-acceptance.json",
    "ef-auth-001-oracle-acceptance.schema.json",
    "ef-auth-001-exact2-execution-reconciliation.json",
    "ef-auth-001-exact2-execution-reconciliation.schema.json",
    "ef-auth-002-exact3-execution-reconciliation.json",
    "ef-auth-002-exact3-execution-reconciliation.schema.json",
    "ef-auth-003-current-surface-reconciliation.json",
    "ef-auth-003-current-surface-reconciliation.schema.json",
    "ef-auth-004-current-surface-reconciliation.json",
    "ef-auth-004-current-surface-reconciliation.schema.json",
    "ef-err-002-current-surface-reconciliation.json",
    "ef-err-002-current-surface-reconciliation.schema.json",
    "ef-err-003-current-surface-reconciliation.json",
    "ef-err-003-current-surface-reconciliation.schema.json",
    "ef-err-004-current-surface-reconciliation.json",
    "ef-err-004-current-surface-reconciliation.schema.json",
    "ef-err-005-current-surface-reconciliation.json",
    "ef-err-005-current-surface-reconciliation.schema.json",
    "ef-hyd-001-current-surface-reconciliation.json",
    "ef-hyd-001-current-surface-reconciliation.schema.json",
    "ef-item-001-current-surface-reconciliation.json",
    "ef-item-001-current-surface-reconciliation.schema.json",
    "ef-item-002-current-surface-reconciliation.json",
    "ef-item-002-current-surface-reconciliation.schema.json",
    "ef-item-003-current-surface-reconciliation.json",
    "ef-item-003-current-surface-reconciliation.schema.json",
    "ef-item-004-current-surface-reconciliation.json",
    "ef-item-004-current-surface-reconciliation.schema.json",
    "ef-shape-font-family-sync-001-logic-model-reconciliation.json",
    "ef-shape-font-family-sync-001-logic-model-reconciliation.schema.json",
    "ef-shape-font-family-sync-001-test-design-reconciliation.json",
    "ef-shape-font-family-sync-001-test-design-reconciliation.schema.json",
    "ef-shape-font-family-sync-001-automation-feasibility-reconciliation.json",
    "ef-shape-font-family-sync-001-automation-feasibility-reconciliation.schema.json",
    "ef-shape-font-persistence-001-logic-model-reconciliation.json",
    "ef-shape-font-persistence-001-logic-model-reconciliation.schema.json",
    "ef-shape-font-persistence-001-test-design-reconciliation.json",
    "ef-shape-font-persistence-001-test-design-reconciliation.schema.json",
    "ef-shape-font-persistence-001-automation-feasibility-reconciliation.json",
    "ef-shape-font-persistence-001-automation-feasibility-reconciliation.schema.json",
    "ef-hyd-002-current-surface-reconciliation.json",
    "ef-hyd-002-current-surface-reconciliation.schema.json",
    "ef-hyd-003-current-surface-reconciliation.json",
    "ef-hyd-003-current-surface-reconciliation.schema.json",
    "ef-hyd-004-current-surface-reconciliation.json",
    "ef-hyd-004-current-surface-reconciliation.schema.json",
    "ef-hyd-005-current-surface-reconciliation.json",
    "ef-hyd-005-current-surface-reconciliation.schema.json",
    "ef-exp-002-current-surface-reconciliation.json",
    "ef-exp-002-current-surface-reconciliation.schema.json",
    "ef-exp-003-current-surface-reconciliation.json",
    "ef-exp-003-current-surface-reconciliation.schema.json",
    "pra-auth-save-refresh-001-current-surface-reconciliation.json",
    "pra-auth-save-refresh-001-current-surface-reconciliation.schema.json",
    "dash-auth-001-current-surface-reconciliation.json",
    "dash-auth-001-current-surface-reconciliation.schema.json",
    "dash-auth-002-current-surface-reconciliation.json",
    "dash-auth-002-current-surface-reconciliation.schema.json",
    "dash-auth-003-current-surface-reconciliation.json",
    "dash-auth-003-current-surface-reconciliation.schema.json",
    "dash-auth-004-current-surface-reconciliation.json",
    "dash-auth-004-current-surface-reconciliation.schema.json",
    "dash-env-001-current-surface-reconciliation.json",
    "dash-env-001-current-surface-reconciliation.schema.json",
    "dash-lic-001-current-surface-reconciliation.json",
    "dash-lic-001-current-surface-reconciliation.schema.json",
    "dash-tpl-001-current-surface-reconciliation.json",
    "dash-tpl-001-current-surface-reconciliation.schema.json",
    "dash-tpl-002-current-surface-reconciliation.json",
    "dash-tpl-002-current-surface-reconciliation.schema.json",
    "dash-tpl-003-current-surface-reconciliation.json",
    "dash-tpl-003-current-surface-reconciliation.schema.json",
    "dash-tpl-004-current-surface-reconciliation.json",
    "dash-tpl-004-current-surface-reconciliation.schema.json",
    "dash-tpl-005-current-surface-reconciliation.json",
    "dash-tpl-005-current-surface-reconciliation.schema.json",
    "dash-tpl-006-current-surface-reconciliation.json",
    "dash-tpl-006-current-surface-reconciliation.schema.json",
  ]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(root, "docs", "knowledge", name));
  }
  const exact2Evidence = path.join(root, "docs", "knowledge", "ef-auth-001-exact2-runtime-evidence");
  fs.mkdirSync(exact2Evidence, { recursive: true });
  for (const name of ["adversarial-results.json", "adversarial.js", "manifest.json", "receipt.json", "receipt.schema.json", "validate.js"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge/ef-auth-001-exact2-runtime-evidence", name), path.join(exact2Evidence, name));
  }
  const exact3Evidence = path.join(root, "docs", "knowledge", "ef-auth-002-exact3-runtime-evidence");
  fs.mkdirSync(exact3Evidence, { recursive: true });
  for (const name of ["adversarial-results.json", "adversarial.js", "manifest.json", "receipt.json", "receipt.schema.json", "validate.js"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge/ef-auth-002-exact3-runtime-evidence", name), path.join(exact3Evidence, name));
  }
  fs.mkdirSync(path.join(root, "docs", "models", "state-machines"), { recursive: true });
  fs.copyFileSync(
    path.resolve(__dirname, "../../docs/models/state-machines/state-machines.json"),
    path.join(root, "docs", "models", "state-machines", "state-machines.json"),
  );
  const textBlockNodes = CHAINS.map(
    ([, testName]) => `tests/ui/test_editor_text_blocks.py::${testName}[chromium-title]`,
  );
  const coverage = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../docs/knowledge/coverage-ledger.json"), "utf8")).coverage_scenarios;
  const collectNodes = [...new Set([...textBlockNodes, ...coverage.flatMap((row) => row.automation_refs || [])])];
  const requirements = CHAINS.map(([suffix]) => `REQ-EDITOR-TEXT-${suffix}-001`).join("\n");
  const checklist = CHAINS.map(
    ([suffix]) => `CHK-EDITOR-TEXT-${suffix}-001 MAN-EDITOR-TEXT-${suffix}-001`,
  ).join("\n");
  const cases = CHAINS.map(
    ([suffix]) => `TC-EDITOR-TEXT-${suffix}-001 MAN-EDITOR-TEXT-${suffix}-001`,
  ).concat(coverage.map((row) => row.test_case_id)).join("\n");
  const rows = CHAINS.map(([suffix, testName]) =>
    `| REQ-EDITOR-TEXT-${suffix}-001 | SCN-EDITOR-TEXT-${suffix}-001 | CHK-EDITOR-TEXT-${suffix}-001 | MAN-EDITOR-TEXT-${suffix}-001 | TC-EDITOR-TEXT-${suffix}-001 | tests/ui/test_editor_text_blocks.py::${testName}[chromium-title] | text-blocks | stage_delta |`,
  ).join("\n");
  write(root, "README.md", "[Основа](docs/test-basis/product-test-basis.md)\n");
  write(root, "docs/test-basis/product-test-basis.md", requirements);
  write(root, "docs/checklists/functional-checklist.md", checklist);
  write(root, "docs/test-cases/test-cases-and-data.md", cases);
  write(root, "docs/traceability/coverage-matrix.md", rows);
  write(
    root,
    "docs/gaps/gap-analysis.md",
    [
      "# Анализ пробелов",
      "",
      "## Подтверждённые пробелы",
      "",
      "| Пробел | Доказательство | Риск | Владелец |",
      "| --- | --- | --- | --- |",
      "| Отмена редактирования списка не имеет устойчивого UI oracle | provenance Bitrix 27796 | P1 | Frontend/Editor + QA |",
      "",
    ].join("\n"),
  );
  write(
    root,
    "docs/traceability/requirement-provenance.md",
    `| ${requirements.replaceAll("\n", ", ")} | Bitrix 24182 | принятое поведение |\n`,
  );
  write(root, "docs/archive/legacy.md", "> Статус: `archived/non-normative`.\n");
  for (const name of ["requirements.json", "product-decisions.json", "findings.json", "coverage-ledger.json"]) {
    fs.copyFileSync(path.resolve(__dirname, "../../docs/knowledge", name), path.join(root, "docs", "knowledge", name));
  }
  write(
    root,
    "docs/bug-reproductions/reproduction-ledger.json",
    '{"schema_version":1,"ledger_kind":"bug_reproductions","confirmed_bugs":0,"unclassified_transitions":0,"reproductions":[]}\n',
  );
  const stateMachines = "docs/models/state-machines";
  const stateMachineManifest = {
    schema_version: 1,
    generated_catalog: `${stateMachines}/catalog.md`,
    flows: [
      {
        id: "SM-EDITOR-FIXTURE",
        title: "Fixture flow",
        file: "editor-fixture-flow.puml",
        status: "accepted",
        functional_layers: ["editor"],
        source_repositories: [],
        source_sha: {},
        last_verified: "2026-07-28",
        requirements: [],
        test_cases: [],
        automation_nodes: [],
        manual_gaps: [],
        transitions: [
          {
            id: "TR-EDITOR-FIXTURE-001",
            status: "accepted",
            disposition: "MANUAL",
            requirements: ["REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001"],
          },
        ],
      },
    ],
  };
  write(
    root,
    path.join(stateMachines, "editor-fixture-flow.puml"),
    "@startuml SM-EDITOR-FIXTURE\nstate \"Готово\" as Ready\n[*] --> Ready : TR-EDITOR-FIXTURE-001\nReady --> [*]\n@enduml\n",
  );
  write(
    root,
    path.join(stateMachines, "state-machines.json"),
    `${JSON.stringify(stateMachineManifest, null, 2)}\n`,
  );
  write(
    root,
    path.join(stateMachines, "catalog.md"),
    renderCatalog(stateMachineManifest),
  );
  for (const file of [path.join(root, "README.md"), ...walkMarkdown(path.join(root, "docs"))]) {
    if (file.includes(`${path.sep}docs${path.sep}archive${path.sep}`)) continue;
    const content = fs.readFileSync(file, "utf8");
    if (/^# .*?\n\n```yaml\n/.test(content)) continue;
    fs.writeFileSync(
      file,
      [
        "# Fixture document",
        "",
        "```yaml",
        "freshness_status: current",
        "freshness_provenance: fixture source",
        "owner_role: QA Documentation Owner",
        "reviewer_role: Independent QA/SDET Reviewer",
        "review_due: NEEDS_OWNER_DECISION",
        "source: fixture",
        "last_verified: 2026-08-10",
        "```",
        "",
        content,
      ].join("\n"),
    );
  }
  const legacyInventory = buildLegacyReconciliationInventory(root);
  write(
    root,
    "contracts/legacy-reconciliation-inventory.json",
    `${JSON.stringify({
      schema_version: 1,
      policy: "frozen_compatibility_layer",
      new_task_specific_packages_allowed: false,
      inventory: legacyInventory,
      canonical_migration: {
        unique_stable_ids: 233,
        present_in_canonical_ledgers: 40,
        deletion_allowed: false,
        not_yet_classified_in_canonical_ledgers: 193,
      },
    }, null, 2)}\n`,
  );
  return {
    root,
    collectNodes,
    profileNodes: new Map([["text-blocks", new Set(textBlockNodes)]]),
    nodeLayers: new Map(collectNodes.map((node) => [node, "stage_delta"])),
  };
}

test("принимает полную task-neutral цепочку Text Blocks", () => {
  const fixture = makeFixture();
  const result = runChecks(fixture);
  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.textBlockChains, 4);
  assert.equal(result.stats.knowledge.unclassifiedScenarios, 0);
});

test("direct gate отклоняет разорванную knowledge-ссылку", () => {
  const fixture = makeFixture();
  write(
    fixture.root,
    "docs/knowledge/coverage-ledger.json",
    JSON.stringify({
      schema_version: 1,
      ledger_kind: "coverage_scenarios",
      coverage_scenarios: [
        {
          scenario_id: "SCN-EDITOR-UNKNOWN-001",
          requirement_id: "REQ-EDITOR-UNKNOWN-001",
          test_case_id: "TC-EDITOR-UNKNOWN-001",
          coverage_decision: "manual",
          manual_reason: "Требуется визуальный oracle",
        },
      ],
    }),
  );

  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("SCENARIO_REQUIREMENT"));
  assert(codes.includes("TEST_CASE_REF"));
});

test("отклоняет task ID вне structured provenance", () => {
  const fixture = makeFixture();
  fs.appendFileSync(
    path.join(fixture.root, "README.md"),
    "Задача 24182; постоянный ID MAN-24182-01\n",
  );
  const result = runChecks(fixture);
  assert(result.errors.some((error) => error.code === "UNSTRUCTURED_PROVENANCE"));
  assert(result.errors.some((error) => error.code === "TASK_CENTRIC_ID"));
  assert(result.errors.some((error) => error.code === "OLD_ID"));
});

test("отклоняет task ID в описании функционального пробела", () => {
  const fixture = makeFixture();
  const file = path.join(fixture.root, "docs/gaps/gap-analysis.md");
  fs.writeFileSync(
    file,
    fs.readFileSync(file, "utf8").replace(
      "Отмена редактирования списка не имеет устойчивого UI oracle",
      "Проверка для задачи 27796 не автоматизирована",
    ),
  );

  const errors = runChecks(fixture).errors.filter(
    (error) => error.code === "GAP_TASK_IDENTITY",
  );
  assert.equal(errors.length, 1);
});

test("отклоняет stale pytest node и разорванную цепочку", () => {
  const fixture = makeFixture();
  const file = path.join(fixture.root, "docs/traceability/coverage-matrix.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("[chromium-title]", "[...]"));
  fs.appendFileSync(
    path.join(fixture.root, "README.md"),
    "`tests/ui/test_editor_text_blocks.py::old_node[...]`\n",
  );
  const result = runChecks(fixture);
  assert(result.errors.some((error) => error.code === "TRACEABILITY_NODE"));
  assert(result.errors.some((error) => error.code === "STALE_NODE"));
});

test("принимает точную ссылку самопроверки из collection", () => {
  const fixture = makeFixture();
  const nodeid = "framework_tests/test_db_write_guard.py::test_db_write_blocked[TRUNCATE users]";
  fixture.collectNodes.push(nodeid);
  fs.appendFileSync(path.join(fixture.root, "README.md"), `\`${nodeid}\`\n`);

  assert.deepEqual(runChecks(fixture).errors, []);
});

test("отклоняет несуществующую самопроверку даже с допустимым префиксом", () => {
  const fixture = makeFixture();
  fs.appendFileSync(
    path.join(fixture.root, "README.md"),
    "`framework_tests/test_db_write_guard.py::test_absent`\n",
  );

  const errors = runChecks(fixture).errors;
  assert.equal(errors.length, 1);
  assert.equal(errors[0].code, "STALE_NODE");
});

test("маркер NON-CURRENT в той же строке снимает STALE_NODE и попадает в stats", () => {
  const fixture = makeFixture();
  fs.appendFileSync(
    path.join(fixture.root, "README.md"),
    "`framework_tests/test_db_write_guard.py::test_absent` **NON-CURRENT**\n",
  );

  const result = runChecks(fixture);
  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.nonCurrentReferences, 1);
});

test("отклоняет basename и slash-form вместо exact pytest nodeid", () => {
  const fixture = makeFixture();
  const exactNode = fixture.collectNodes[0];
  const basenameNode = exactNode.replace("tests/ui/", "");
  const slashNode = exactNode.replace("::", "/");
  fs.appendFileSync(
    path.join(fixture.root, "README.md"),
    `\`${basenameNode}\`\n\`${slashNode}\`\n`,
  );

  const errors = runChecks(fixture).errors.filter(
    (error) => error.code === "NON_EXACT_NODE",
  );
  assert.equal(errors.length, 2);
});

test("отклоняет file-only и bare test name в automation docs", () => {
  const fixture = makeFixture();
  fs.appendFileSync(
    path.join(fixture.root, "docs/test-cases/test-cases-and-data.md"),
    "\n| **Автотест** | `test_editor_text_blocks.py`, `test_editor_text_blocks_old_node` |\n",
  );

  const errors = runChecks(fixture).errors.filter(
    (error) => error.code === "NON_EXACT_NODE",
  );
  assert.equal(errors.length, 2);
});

test("отклоняет подмену profile и lifecycle layer", () => {
  const fixture = makeFixture();
  const file = path.join(fixture.root, "docs/traceability/coverage-matrix.md");
  const content = fs
    .readFileSync(file, "utf8")
    .replace("| text-blocks | stage_delta |", "| editor-text-blocks | prod_regression |");
  fs.writeFileSync(file, content);
  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("TRACEABILITY_PROFILE"));
  assert(codes.includes("TRACEABILITY_LAYER"));
});

test("сверяет profile и lifecycle layer с slider-autotests evidence", () => {
  const fixture = makeFixture();
  fixture.profileNodes.set("text-blocks", new Set(fixture.collectNodes.slice(1)));
  fixture.nodeLayers.set(fixture.collectNodes[0], "prod_regression");

  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("TRACEABILITY_PROFILE"));
  assert(codes.includes("TRACEABILITY_LAYER"));
});

test("загружает text-blocks profile и layers из явного slider-autotests path", () => {
  const fixture = makeFixture();
  const sliderAutotestsPath = fs.mkdtempSync(path.join(os.tmpdir(), "slider-autotests-contract-"));
  write(
    sliderAutotestsPath,
    "config/targeted_profiles.yaml",
    "version: 1\nprofiles:\n  - id: text-blocks\n    selectors:\n      - tests/ui/test_editor_text_blocks.py\n",
  );
  write(
    sliderAutotestsPath,
    "config/test_layers.yaml",
    "version: 1\nrules:\n  - selector: tests/ui/test_editor_text_blocks.py\n    layer: stage_delta\n",
  );

  const evidence = loadSliderAutotestsEvidence(sliderAutotestsPath, fixture.collectNodes);
  assert.deepEqual(
    [...evidence.profileNodes.get("text-blocks")],
    fixture.collectNodes.filter((node) => node.startsWith("tests/ui/test_editor_text_blocks.py::")),
  );
  assert.equal(evidence.nodeLayers.get(fixture.collectNodes[0]), "stage_delta");
});

test("collect предпочитает локальную repository .venv", () => {
  const { repository, worktree } = makeLinkedWorktree();
  const localNodeid = "tests/test_local_venv.py::test_selected";
  const frameworkNodeid = "framework_tests/test_db_write_guard.py::test_db_write_blocked[TRUNCATE users]";
  writeFakePython(repository, "tests/test_shared_venv.py::test_not_selected");
  writeFakePython(worktree, `${localNodeid}\n${frameworkNodeid}\n2 tests collected`);

  assert.deepEqual(collectFromSliderAutotests(worktree), [localNodeid, frameworkNodeid]);
});

test("collect использует .venv основной копии для linked worktree", () => {
  const { repository, worktree } = makeLinkedWorktree();
  const nodeid = "tests/test_linked_worktree.py::test_selected";
  writeFakePython(repository, nodeid);

  assert.equal(fs.existsSync(path.join(worktree, ".venv", "bin", "python")), false);
  assert.deepEqual(collectFromSliderAutotests(worktree), [nodeid]);
});

test("collect возвращает VENV BLOCKED без repository .venv", () => {
  const { worktree } = makeLinkedWorktree();

  assert.throws(
    () => collectFromSliderAutotests(worktree),
    /VENV BLOCKED/,
  );
});

// Fixture копирует текущий coverage ledger: lifecycle rules должны охватывать
// его модули, чтобы CLI-тест не зависел от исторического списка из семи файлов.
function writeFixtureLayers(root, nodeids) {
  const selectors = [...new Set(nodeids.map((node) => node.split("::")[0]))];
  write(root, "config/test_layers.yaml", "version: 1\nrules:\n" + selectors.map(
    (selector) => `  - selector: ${selector}\n    layer: stage_delta\n`,
  ).join(""));
}

test("CLI с --collect-file не требует repository .venv", () => {
  const fixture = makeFixture();
  const sliderAutotestsPath = fs.mkdtempSync(path.join(os.tmpdir(), "slider-autotests-collect-file-"));
  write(
    sliderAutotestsPath,
    "config/targeted_profiles.yaml",
    "version: 1\nprofiles:\n  - id: text-blocks\n    selectors:\n      - tests/ui/test_editor_text_blocks.py\n",
  );
  writeFixtureLayers(sliderAutotestsPath, fixture.collectNodes);
  const collectFile = path.join(fixture.root, "collect.txt");
  fs.writeFileSync(collectFile, `${fixture.collectNodes.join("\n")}\n`);

  const result = spawnSync(
    process.execPath,
    [
      path.resolve(__dirname, "../check-qa-docs.js"),
      "--root",
      fixture.root,
      "--slider-autotests-path",
      sliderAutotestsPath,
      "--collect-file",
      collectFile,
    ],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /QA DOCS CHECK: PASS/);
});

test("CLI принимает канонический --slider-autotests-path", () => {
  const fixture = makeFixture();
  const sliderAutotestsPath = fs.mkdtempSync(
    path.join(os.tmpdir(), "slider-autotests-collect-file-"),
  );
  write(
    sliderAutotestsPath,
    "config/targeted_profiles.yaml",
    "version: 1\nprofiles:\n  - id: text-blocks\n    selectors:\n      - tests/ui/test_editor_text_blocks.py\n",
  );
  writeFixtureLayers(sliderAutotestsPath, fixture.collectNodes);
  const collectFile = path.join(fixture.root, "collect.txt");
  fs.writeFileSync(collectFile, `${fixture.collectNodes.join("\n")}\n`);

  const result = spawnSync(
    process.execPath,
    [
      path.resolve(__dirname, "../check-qa-docs.js"),
      "--root",
      fixture.root,
      "--slider-autotests-path",
      sliderAutotestsPath,
      "--collect-file",
      collectFile,
    ],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /QA DOCS CHECK: PASS/);
});

test("CLI отклоняет удалённый --api-tests-path", () => {
  const result = spawnSync(
    process.execPath,
    [
      path.resolve(__dirname, "../check-qa-docs.js"),
      "--api-tests-path",
      fs.mkdtempSync(path.join(os.tmpdir(), "slider-autotests-removed-alias-")),
    ],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Неизвестный аргумент: --api-tests-path/);
});

test("current QA docs используют только slider-autotests identity", () => {
  const repoRoot = path.resolve(__dirname, "../..");
  const currentFiles = [path.join(repoRoot, "README.md")];
  const pending = [path.join(repoRoot, "docs")];
  while (pending.length) {
    const current = pending.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (path.relative(repoRoot, absolute) !== "docs/archive") pending.push(absolute);
      } else if (entry.isFile() && /\.(json|md)$/.test(entry.name)) {
        currentFiles.push(absolute);
      }
    }
  }
  const stale = currentFiles
    .filter((file) => fs.readFileSync(file, "utf8").includes("api-tests"))
    .map((file) => path.relative(repoRoot, file));

  assert.deepEqual(stale, []);
});

test("отклоняет raw local path и dated audit", () => {
  const fixture = makeFixture();
  write(
    fixture.root,
    "docs/test-basis/source-audit-2026-07-16.md",
    "Источник: /private/tmp/raw-evidence.json\n",
  );
  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("RAW_REPORT"));
  assert(codes.includes("RAW_LOCAL_PATH"));
});

test("отклоняет raw runtime audit 2026-05-25 внутри active docs", () => {
  const fixture = makeFixture();
  fs.appendFileSync(
    path.join(fixture.root, "docs/test-cases/test-cases-and-data.md"),
    "\n## Релизный SDET-аудит stage — 2026-05-25\n\nФактический runtime результат.\n",
  );

  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("RAW_RUNTIME_AUDIT"));
});

test("отклоняет архив без статуса и битую Markdown-ссылку", () => {
  const fixture = makeFixture();
  write(fixture.root, "docs/archive/unmarked.md", "# Старый документ\n");
  fs.appendFileSync(path.join(fixture.root, "README.md"), "[Нет файла](docs/missing.md)\n");
  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("ARCHIVE_STATUS"));
  assert(codes.includes("BROKEN_LINK"));
});

test("отклоняет неизвестный freshness status и неполные ownership metadata", () => {
  const fixture = makeFixture();
  write(
    fixture.root,
    "docs/knowledge/missing-metadata.md",
    "# Материальный документ без metadata\n",
  );
  write(
    fixture.root,
    "docs/onboarding/current-doc.md",
    [
      "# Текущий документ",
      "",
      "```yaml",
      "freshness_status: bootstrap-normalized",
      "owner_role: QA Documentation Owner",
      "review_due: когда-нибудь",
      "```",
      "",
    ].join("\n"),
  );

  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("MISSING_METADATA_BLOCK"));
  assert(codes.includes("FRESHNESS_STATUS"));
  assert(codes.includes("OWNERSHIP_METADATA"));
  assert(codes.includes("REVIEW_DUE"));
});

test("принимает канонические freshness и ownership metadata", () => {
  const fixture = makeFixture();
  write(
    fixture.root,
    "docs/onboarding/current-doc.md",
    [
      "# Текущий документ",
      "",
      "```yaml",
      "freshness_status: needs-decision",
      "freshness_provenance: fixture source",
      "owner_role: QA Documentation Owner",
      "reviewer_role: Independent QA/SDET Reviewer",
      "review_due: NEEDS_OWNER_DECISION",
      "source: fixture",
      "last_verified: 2026-08-10",
      "```",
      "",
    ].join("\n"),
  );

  assert.deepEqual(runChecks(fixture).errors, []);
});

test("отклоняет generated catalog без обязательного metadata block", () => {
  const fixture = makeFixture();
  const catalogFile = path.join(
    fixture.root,
    "docs",
    "models",
    "state-machines",
    "catalog.md",
  );
  const catalog = fs.readFileSync(catalogFile, "utf8");
  fs.writeFileSync(
    catalogFile,
    catalog.replace(/\n```yaml\n[\s\S]*?\n```\n/, "\n"),
  );

  const codes = runChecks(fixture).errors.map((error) => error.code);
  assert(codes.includes("MISSING_METADATA_BLOCK"));
});

test("отклоняет согласованные legacy filenames в README, active docs и scripts", () => {
  const legacyFilename = ["QA", "Regression", "Checklist.md"].join("_");
  for (const target of [
    "README.md",
    "docs/gaps/legacy-reference.md",
    "scripts/legacy-reference.js",
  ]) {
    const fixture = makeFixture();
    write(fixture.root, target, `legacy reference: ${legacyFilename}\n`);
    const errors = runChecks(fixture).errors.filter(
      (error) => error.code === "FORBIDDEN_LEGACY_FILENAME",
    );
    assert.equal(errors.length, 1, `legacy filename was not rejected in ${target}`);
  }
});

test("отклоняет устаревший catalog state machines", () => {
  const fixture = makeFixture();
  const root = fixture.root;
  const stateMachines = "docs/models/state-machines";
  const manifestFile = path.join(root, stateMachines, "state-machines.json");
  write(
    root,
    path.join(stateMachines, "editor-flow.puml"),
    "@startuml SM-EDITOR-CATALOG\nstate \"Готово\" as Ready\n[*] --> Ready : TR-EDITOR-CATALOG-001\nReady --> [*]\n@enduml\n",
  );
  write(
    root,
    path.join(stateMachines, "state-machines.json"),
    `${JSON.stringify(
      {
        schema_version: 1,
        generated_catalog: `${stateMachines}/catalog.md`,
        flows: [
          {
            id: "SM-EDITOR-CATALOG",
            title: "Исходный flow",
            file: "editor-flow.puml",
            status: "accepted",
            functional_layers: ["editor"],
            source_repositories: [],
            source_sha: {},
            last_verified: "2026-07-28",
            requirements: [],
            test_cases: [],
            automation_nodes: [],
            manual_gaps: [],
            transitions: [
              {
                id: "TR-EDITOR-CATALOG-001",
                status: "accepted",
                disposition: "MANUAL",
                requirements: ["REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001"],
              },
            ],
          },
        ],
      },
      null,
      2,
    )}\n`,
  );
  const catalogScript = path.resolve(__dirname, "../state-machine-catalog.js");
  const writeCatalog = spawnSync(process.execPath, [catalogScript, "--write-catalog"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(writeCatalog.status, 0, `${writeCatalog.stdout}\n${writeCatalog.stderr}`);

  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows[0].title = "Изменённый flow";
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

  const sliderAutotestsPath = fs.mkdtempSync(path.join(os.tmpdir(), "slider-autotests-state-machine-gate-"));
  write(
    sliderAutotestsPath,
    "config/targeted_profiles.yaml",
    "version: 1\nprofiles:\n  - id: text-blocks\n    selectors:\n      - tests/ui/test_editor_text_blocks.py\n",
  );
  write(
    sliderAutotestsPath,
    "config/test_layers.yaml",
    "version: 1\nrules:\n  - selector: tests/ui/test_editor_text_blocks.py\n    layer: stage_delta\n",
  );
  const collectFile = path.join(root, "collect.txt");
  fs.writeFileSync(collectFile, `${fixture.collectNodes.join("\n")}\n`);

  const checkGate = spawnSync(
    process.execPath,
    [
      path.resolve(__dirname, "../check-qa-docs.js"),
      "--root",
      root,
      "--slider-autotests-path",
      sliderAutotestsPath,
      "--collect-file",
      collectFile,
    ],
    {
      encoding: "utf8",
    },
  );
  assert.equal(checkGate.status, 1);
  assert.match(checkGate.stderr, /state-machine catalog is stale/);
});
