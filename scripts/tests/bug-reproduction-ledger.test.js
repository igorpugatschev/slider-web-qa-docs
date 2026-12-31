const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const {
  validateBugReproductionLedger,
} = require("../bug-reproduction-ledger.js");

function fixture(classification = "PENDING_PRODUCT_FIX") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bug-reproduction-ledger-"));
  const manualPackage = "docs/bug-reproductions/example.md";
  fs.mkdirSync(path.join(root, "docs/bug-reproductions"), { recursive: true });
  fs.writeFileSync(path.join(root, manualPackage), "# Example\n");
  fs.writeFileSync(
    path.join(root, "docs/bug-reproductions/reproduction-ledger.json"),
    JSON.stringify({
      schema_version: 1,
      ledger_kind: "bug_reproductions",
      confirmed_bugs: 1,
      unclassified_transitions: classification === "UNKNOWN" ? 1 : 0,
      reproductions: [{
        reproduction_id: "REPRO-BACKEND-EXAMPLE-001",
        finding_id: "BUG-BACKEND-EXAMPLE-001",
        baseline_row_id: "BE-T10",
        priority: "P0",
        severity: "S1",
        ui_reachability: "UNKNOWN",
        effective_context: "FREE_NO_TEAM",
        p0_p1_readiness_blocker: true,
        current_state: "OPEN_CONFIRMED",
        manual_package: manualPackage,
        permanent_regression_refs: [],
        transitions: [{
          transition_id: "TR-BUG-EXAMPLE-001",
          from: "OPEN_CONFIRMED",
          to: "FIX_AVAILABLE",
          classification,
          guard: "source fix exists",
        }],
      }],
    }),
  );
  return root;
}

test("принимает полностью классифицированный lifecycle открытого дефекта", () => {
  const result = validateBugReproductionLedger(
    fixture(),
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  );
  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.unclassifiedTransitions, 0);
});

test("отклоняет неизвестную классификацию перехода", () => {
  const result = validateBugReproductionLedger(
    fixture("UNKNOWN"),
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  );
  assert(result.errors.some((error) => error.message.includes("unclassified transition")));
});

test("закрытие требует permanent regression reference", () => {
  const root = fixture();
  const file = path.join(root, "docs/bug-reproductions/reproduction-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(file, "utf8"));
  ledger.reproductions[0].current_state = "CLOSED_REGRESSION";
  fs.writeFileSync(file, JSON.stringify(ledger));
  const result = validateBugReproductionLedger(
    root,
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  );
  assert(result.errors.some((error) => error.message.includes("no permanent regression")));
});

test("отклоняет неклассифицированные риск и UI reachability", () => {
  const root = fixture();
  const file = path.join(root, "docs/bug-reproductions/reproduction-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(file, "utf8"));
  ledger.reproductions[0].severity = "Medium";
  ledger.reproductions[0].ui_reachability = "HIDDEN";
  ledger.reproductions[0].effective_context = "FREE_WITHOUT_CONTEXT";
  delete ledger.reproductions[0].p0_p1_readiness_blocker;
  fs.writeFileSync(file, JSON.stringify(ledger));

  const messages = validateBugReproductionLedger(
    root,
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  ).errors.map((error) => error.message);
  assert(messages.some((message) => message.includes("invalid severity")));
  assert(messages.some((message) => message.includes("invalid UI reachability")));
  assert(messages.some((message) => message.includes("invalid effective context")));
  assert(messages.some((message) => message.includes("invalid P0/P1 readiness blocker")));
});

test("принимает retracted observation без confirmed-bug и permanent credit", () => {
  const root = fixture();
  const file = path.join(root, "docs/bug-reproductions/reproduction-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(file, "utf8"));
  const item = ledger.reproductions[0];
  ledger.confirmed_bugs = 0;
  item.current_state = "RETRACTED";
  item.severity = null;
  item.confirmed_bug = false;
  item.terminal_classification = "INVALID_EXPECTED_BEHAVIOR";
  item.candidate_classification = "UNCONFIRMED_BACKEND_ROBUSTNESS_CANDIDATE";
  item.terminal_characterization_credit = 1;
  item.transitions.push({
    transition_id: "TR-BUG-EXAMPLE-RETRACTED",
    from: "UNCONFIRMED_CANDIDATE",
    to: "RETRACTED",
    classification: "INVALID_EXPECTED_BEHAVIOR",
    guard: "accepted product contract invalidates the old expected result",
  });
  fs.writeFileSync(file, JSON.stringify(ledger));

  const result = validateBugReproductionLedger(
    root,
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  );
  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.confirmedBugs, 0);
  assert.equal(result.stats.unclassifiedTransitions, 0);
});

test("отклоняет retracted запись с confirmed-bug семантикой", () => {
  const root = fixture();
  const file = path.join(root, "docs/bug-reproductions/reproduction-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(file, "utf8"));
  ledger.confirmed_bugs = 0;
  ledger.reproductions[0].current_state = "RETRACTED";
  ledger.reproductions[0].severity = null;
  fs.writeFileSync(file, JSON.stringify(ledger));

  const messages = validateBugReproductionLedger(
    root,
    new Set(["BUG-BACKEND-EXAMPLE-001"]),
  ).errors.map((error) => error.message);
  assert(messages.some((message) => message.includes("confirmed_bug=false")));
});
