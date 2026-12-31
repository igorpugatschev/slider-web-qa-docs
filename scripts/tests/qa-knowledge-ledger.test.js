const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const {
  applyKnowledgeDelta,
  planKnowledgeDelta,
  validateDeltaApplication,
  validateKnowledgeDelta,
  validateKnowledgeLedgers,
  writeLedgers,
} = require("../qa-knowledge-ledger.js");

const REPO_ROOT = path.resolve(__dirname, "../..");

function readJson(relativePath) {
  return JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, relativePath), "utf8"),
  );
}

test("knowledge ledgers declare versioned task-neutral collections", () => {
  const fixtures = [
    ["docs/knowledge/requirements.json", "requirements", "requirements"],
    [
      "docs/knowledge/product-decisions.json",
      "product_decisions",
      "product_decisions",
    ],
    ["docs/knowledge/findings.json", "findings", "findings"],
    [
      "docs/knowledge/coverage-ledger.json",
      "coverage_scenarios",
      "coverage_scenarios",
    ],
  ];

  for (const [file, ledgerKind, collection] of fixtures) {
    const document = readJson(file);
    assert.equal(document.schema_version, 1);
    assert.equal(document.ledger_kind, ledgerKind);
    assert.ok(Array.isArray(document[collection]));
  }
});

test("schema defines every permanent QA knowledge record", () => {
  const schema = readJson("contracts/qa-knowledge-ledger.schema.json");

  assert.equal(
    schema.$schema,
    "https://json-schema.org/draft/2020-12/schema",
  );
  for (const definition of [
    "provenance",
    "requirementVersion",
    "requirement",
    "productDecision",
    "finding",
    "coverageScenario",
    "evidenceRef",
  ]) {
    assert.ok(schema.$defs[definition], `missing schema definition ${definition}`);
  }
  assert.deepEqual(
    schema.$defs.coverageScenario.properties.follow_up_decision.enum,
    ["new_automation", "manual", "blocked_by_testability", "not_applicable"],
  );
  assert.equal(
    schema.$defs.coverageScenario.properties.follow_up_detail.type,
    "string",
  );
});

test("delta schema фиксирует четыре решения публикации и запрещает лишние поля", () => {
  const schema = readJson("contracts/qa-knowledge-delta.schema.json");
  assert.equal(schema.additionalProperties, false);
  assert.deepEqual(schema.properties.classification.enum, [
    "UPDATE",
    "MERGE",
    "SUPERSEDE",
    "SKIP",
  ]);
  for (const field of [
    "source_task",
    "acceptance_ref",
    "accepted_stage_sha",
    "reason",
    "evidence_refs",
  ]) assert.ok(schema.required.includes(field), `missing delta field ${field}`);
});

function provenance() {
  return [
    {
      source_type: "bitrix_task",
      source_ref: "Bitrix task",
      source_task: "27110",
      observed_at: "2026-07-24",
      role: "requirement_origin",
    },
  ];
}

function evidence() {
  return [
    {
      kind: "manual",
      ref: "manual-verification:group-resize",
      safe_summary: "Ручная проверка выполнена",
    },
  ];
}

function validDocuments() {
  return {
    requirements: {
      schema_version: 1,
      ledger_kind: "requirements",
      requirements: [
        {
          requirement_id: "REQ-EDITOR-GROUP-RESIZE-LINES-001",
          functional_component: "editor-shapes",
          risk: "p1",
          current_version: 1,
          versions: [
            {
              version: 1,
              status: "current",
              expected_behavior: "Линии сохраняют направление",
              accepted_at: "2026-07-24",
              decision_ids: ["DEC-EDITOR-GROUP-RESIZE-LINES-001"],
              provenance: provenance(),
            },
          ],
        },
      ],
    },
    productDecisions: {
      schema_version: 1,
      ledger_kind: "product_decisions",
      product_decisions: [
        {
          decision_id: "DEC-EDITOR-GROUP-RESIZE-LINES-001",
          status: "accepted",
          statement: "Направление линий сохраняется при групповом resize",
          requirement_ids: ["REQ-EDITOR-GROUP-RESIZE-LINES-001"],
          decided_at: "2026-07-24",
          provenance: provenance(),
        },
      ],
    },
    findings: {
      schema_version: 1,
      ledger_kind: "findings",
      findings: [
        {
          finding_id: "BUG-EDITOR-GROUP-RESIZE-DIRECTION-001",
          kind: "product_bug",
          status: "fixed",
          requirement_ids: ["REQ-EDITOR-GROUP-RESIZE-LINES-001"],
          summary: "Направление линий сбрасывалось",
          expected: "Направление сохраняется",
          actual: "До исправления линии становились горизонтальными",
          severity: "S3",
          priority: "P2",
          reproducibility: "confirmed",
          retest: {
            status: "passed",
            checked_at: "2026-07-24",
            evidence: evidence(),
          },
          provenance: provenance(),
          evidence: evidence(),
        },
      ],
    },
    coverage: {
      schema_version: 1,
      ledger_kind: "coverage_scenarios",
      coverage_scenarios: [
        {
          scenario_id: "SCN-EDITOR-GROUP-RESIZE-LINES-001",
          requirement_id: "REQ-EDITOR-GROUP-RESIZE-LINES-001",
          test_case_id: "TC-EDITOR-GROUP-RESIZE-LINES-001",
          functional_component: "editor-shapes",
          risk: "p1",
          coverage_decision: "existing_automation",
          execution_status: "passed",
          automation_refs: [
            "tests/ui/test_editor_group_line_resize.py::test_group_resize[chromium]",
          ],
          last_verified: "2026-07-24",
          provenance: provenance(),
        },
      ],
    },
  };
}

function writeDocuments(documents) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qa-knowledge-ledger-"));
  const directory = path.join(root, "docs", "knowledge");
  fs.mkdirSync(directory, { recursive: true });
  for (const [key, file] of [
    ["requirements", "requirements.json"],
    ["productDecisions", "product-decisions.json"],
    ["findings", "findings.json"],
    ["coverage", "coverage-ledger.json"],
  ]) {
    fs.writeFileSync(
      path.join(directory, file),
      `${JSON.stringify(documents[key], null, 2)}\n`,
    );
  }
  return root;
}

function validate(documents, options = {}) {
  return validateKnowledgeLedgers({
    root: writeDocuments(documents),
    collectedNodes:
      options.collectedNodes ??
      new Set([
        "tests/ui/test_editor_group_line_resize.py::test_group_resize[chromium]",
      ]),
    nodeLayers: options.nodeLayers ?? new Map(),
    testCaseIds:
      options.testCaseIds ??
      new Set(["TC-EDITOR-GROUP-RESIZE-LINES-001"]),
  });
}

test("accepts a complete requirement-to-regression chain", () => {
  const result = validate(validDocuments());

  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.requirements, 1);
  assert.equal(result.stats.requirementVersions, 1);
  assert.equal(result.stats.findings, 1);
  assert.equal(result.stats.coverageScenarios, 1);
  assert.equal(result.stats.unclassifiedScenarios, 0);
  assert.match(result.canonicalSha256, /^[0-9a-f]{64}$/);
});

const negativeCases = [
  [
    "new automation without exact node",
    (documents) => {
      documents.coverage.coverage_scenarios[0].coverage_decision =
        "new_automation";
      documents.coverage.coverage_scenarios[0].automation_refs = [];
    },
    "AUTOMATION_NODE",
  ],
  [
    "characterization with non-schema follow-up decision",
    (documents) => {
      documents.coverage.coverage_scenarios[0].coverage_decision =
        "characterization";
      documents.coverage.coverage_scenarios[0].follow_up_decision =
        "product_acceptance_then_automation";
    },
    "CHARACTERIZATION_FOLLOW_UP",
  ],
  [
    "task identity in stable requirement id",
    (documents) => {
      documents.requirements.requirements[0].requirement_id =
        "REQ-EDITOR-TASK-27110-001";
    },
    "TASK_IDENTITY",
  ],
  [
    "two current requirement versions",
    (documents) => {
      documents.requirements.requirements[0].versions.push({
        ...documents.requirements.requirements[0].versions[0],
        version: 2,
      });
    },
    "CURRENT_VERSION_COUNT",
  ],
  [
    "current_version points to another version",
    (documents) => {
      documents.requirements.requirements[0].current_version = 2;
    },
    "CURRENT_VERSION_MISMATCH",
  ],
  [
    "finding references an unknown requirement",
    (documents) => {
      documents.findings.findings[0].requirement_ids = [
        "REQ-EDITOR-UNKNOWN-001",
      ];
    },
    "FINDING_REQUIREMENT",
  ],
  [
    "scenario has no coverage decision",
    (documents) => {
      delete documents.coverage.coverage_scenarios[0].coverage_decision;
    },
    "COVERAGE_DECISION",
  ],
  [
    "automation node is not collected",
    () => {},
    "AUTOMATION_NODE",
    { collectedNodes: new Set() },
  ],
  [
    "manual scenario has no reason",
    (documents) => {
      const scenario = documents.coverage.coverage_scenarios[0];
      scenario.coverage_decision = "manual";
      scenario.automation_refs = [];
    },
    "MANUAL_REASON",
  ],
  [
    "testability blocker has no gap",
    (documents) => {
      const scenario = documents.coverage.coverage_scenarios[0];
      scenario.coverage_decision = "blocked_by_testability";
      scenario.execution_status = "blocked";
      scenario.automation_refs = [];
    },
    "TESTABILITY_GAP",
  ],
  [
    "not applicable scenario has no reason",
    (documents) => {
      const scenario = documents.coverage.coverage_scenarios[0];
      scenario.coverage_decision = "not_applicable";
      scenario.execution_status = "not_applicable";
      scenario.automation_refs = [];
    },
    "APPLICABILITY_REASON",
  ],
  [
    "accepted decision has no provenance",
    (documents) => {
      documents.productDecisions.product_decisions[0].provenance = [];
    },
    "DECISION_PROVENANCE",
  ],
  [
    "fixed finding has no retest",
    (documents) => {
      delete documents.findings.findings[0].retest;
    },
    "FIXED_RETEST",
  ],
  [
    "scenario references an unknown test case",
    () => {},
    "TEST_CASE_REF",
    { testCaseIds: new Set() },
  ],
];

for (const [name, mutate, expectedCode, options] of negativeCases) {
  test(`rejects ${name}`, () => {
    const documents = validDocuments();
    mutate(documents);

    const codes = validate(documents, options).errors.map((error) => error.code);

    assert.ok(codes.includes(expectedCode), `${expectedCode} not in ${codes}`);
  });
}

function validDelta(classification = "UPDATE") {
  return {
    schema_version: 2,
    source_task: "29001",
    acceptance_ref: "user-acceptance:29001",
    accepted_stage_sha: "a".repeat(40),
    classification,
    reason: classification === "SKIP" ? "Принятое поведение и покрытие не изменились" : "Обновлён принятый контракт",
    requirements: classification === "SKIP" ? [] : validDocuments().requirements.requirements,
    product_decisions: [],
    findings: [],
    coverage_changes: [],
    test_case_changes: [],
    superseded_ids: [],
    evidence_refs: ["acceptance:29001"],
  };
}

test("принимает SKIP без изменений и не меняет ledgers", () => {
  const documents = validDocuments();
  const delta = validDelta("SKIP");
  assert.deepEqual(validateKnowledgeDelta(delta), []);
  assert.deepEqual(applyKnowledgeDelta(documents, delta).documents, documents);
});

test("строит детерминированный plan для UPDATE", () => {
  const documents = validDocuments();
  const delta = validDelta();
  delta.requirements[0] = {
    ...delta.requirements[0],
    risk: "p0",
  };
  assert.deepEqual(planKnowledgeDelta(documents, delta).operations, [
    {
      collection: "requirements",
      id: "REQ-EDITOR-GROUP-RESIZE-LINES-001",
      operation: "replace",
    },
  ]);
});

test("повторное применение delta идемпотентно", () => {
  const documents = validDocuments();
  const delta = validDelta();
  delta.requirements[0] = {
    ...delta.requirements[0],
    risk: "p0",
  };
  const first = applyKnowledgeDelta(documents, delta).documents;
  const second = applyKnowledgeDelta(first, delta);
  assert.deepEqual(second.documents, first);
  assert.equal(second.plan.operations[0].operation, "unchanged");
});

test("отклоняет изменения внутри SKIP", () => {
  const delta = validDelta("SKIP");
  delta.findings.push(validDocuments().findings.findings[0]);
  assert.ok(validateKnowledgeDelta(delta).some((error) => error.code === "DELTA_SKIP_CHANGES"));
});

test("SUPERSEDE требует список заменённых идентификаторов", () => {
  const delta = validDelta("SUPERSEDE");
  assert.ok(validateKnowledgeDelta(delta).some((error) => error.code === "DELTA_SUPERSEDE"));
});

test("отклоняет неизвестное поле delta", () => {
  const delta = validDelta("SKIP");
  delta.unexpected = true;
  assert.ok(validateKnowledgeDelta(delta).some((error) => error.code === "DELTA_UNKNOWN_FIELD"));
});

test("writer не переписывает ledgers без семантических изменений", () => {
  const documents = validDocuments();
  const root = writeDocuments(documents);
  assert.deepEqual(writeLedgers(root, documents, JSON.parse(JSON.stringify(documents))), []);
});

test("validate-delta отклоняет неполную итоговую requirement-запись до записи", () => {
  const documents = validDocuments();
  const delta = validDelta();
  delete delta.requirements[0].versions;
  const codes = validateDeltaApplication("unused", documents, delta).map((error) => error.code);
  assert.ok(codes.includes("CURRENT_VERSION_MISMATCH"));
});
