#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const LEDGER_PATH = "docs/bug-reproductions/reproduction-ledger.json";
const STATES = new Set([
  "OPEN_CONFIRMED",
  "FIX_AVAILABLE",
  "FIX_VERIFICATION",
  "CLOSED_REGRESSION",
  "UNCONFIRMED_CANDIDATE",
  "RETRACTED",
]);
const CLASSIFICATIONS = new Set([
  "PENDING_PRODUCT_FIX",
  "PENDING_DEPLOYED_FIX_IDENTITY",
  "RETEST_FAILED_OR_BLOCKED",
  "RETEST_PASSED_AND_REGRESSION_LINKED",
  "INVALID_EXPECTED_BEHAVIOR",
]);
const CONFIRMED_BUG_STATES = new Set([
  "OPEN_CONFIRMED",
  "FIX_AVAILABLE",
  "FIX_VERIFICATION",
]);

function validateBugReproductionLedger(root, findingIds = new Set()) {
  const errors = [];
  const add = (message) => errors.push({
    code: "BUG_REPRODUCTION_LEDGER",
    file: LEDGER_PATH,
    line: 1,
    message,
  });
  let ledger;
  try {
    ledger = JSON.parse(fs.readFileSync(path.join(root, LEDGER_PATH), "utf8"));
  } catch (error) {
    add(`cannot read ledger: ${error.message}`);
    return { errors, stats: { reproductions: 0, transitions: 0, unclassifiedTransitions: 0 } };
  }

  if (ledger.schema_version !== 1 || ledger.ledger_kind !== "bug_reproductions") {
    add("unsupported ledger identity");
  }
  if (!Array.isArray(ledger.reproductions)) add("reproductions must be an array");
  const reproductions = Array.isArray(ledger.reproductions) ? ledger.reproductions : [];
  const reproductionIds = new Set();
  const transitionIds = new Set();
  let transitionCount = 0;
  let unclassifiedTransitions = 0;
  let confirmedBugs = 0;

  for (const item of reproductions) {
    if (!/^REPRO-[A-Z0-9]+(?:-[A-Z0-9]+)+$/.test(item.reproduction_id ?? "")) {
      add(`invalid reproduction id: ${String(item.reproduction_id)}`);
    } else if (reproductionIds.has(item.reproduction_id)) {
      add(`duplicate reproduction id: ${item.reproduction_id}`);
    } else reproductionIds.add(item.reproduction_id);

    if (!findingIds.has(item.finding_id)) add(`unknown finding: ${String(item.finding_id)}`);
    if (!STATES.has(item.current_state)) add(`invalid state: ${String(item.current_state)}`);
    if (CONFIRMED_BUG_STATES.has(item.current_state)) {
      confirmedBugs += 1;
    }
    if (!/^P[0-4]$/.test(item.priority ?? "")) add(`invalid priority: ${String(item.priority)}`);
    if (
      item.current_state === "RETRACTED"
        ? item.severity !== null
        : !/^S[1-5]$/.test(item.severity ?? "")
    ) {
      add(`invalid severity: ${String(item.severity)}`);
    }
    if (!new Set(["PRESENT", "ABSENT", "UNKNOWN"]).has(item.ui_reachability)) {
      add(`invalid UI reachability: ${String(item.ui_reachability)}`);
    }
    if (!new Set(["FREE_NO_TEAM", "FREE_BUSINESS_TEAM_MEMBER", "BUSINESS_TEAM_ADMIN"]).has(item.effective_context)) {
      add(`invalid effective context: ${String(item.effective_context)}`);
    }
    if (typeof item.p0_p1_readiness_blocker !== "boolean") {
      add(`invalid P0/P1 readiness blocker: ${String(item.p0_p1_readiness_blocker)}`);
    }
    const manualPath = path.resolve(root, item.manual_package ?? "");
    const repositoryRoot = path.resolve(root);
    if (
      !item.manual_package ||
      (manualPath !== repositoryRoot && !manualPath.startsWith(`${repositoryRoot}${path.sep}`)) ||
      !fs.existsSync(manualPath)
    ) {
      add(`missing manual package: ${String(item.manual_package)}`);
    }
    if (!Array.isArray(item.transitions)) {
      add(`transitions must be an array: ${item.reproduction_id}`);
      continue;
    }
    for (const transition of item.transitions) {
      transitionCount += 1;
      if (!/^TR-BUG-[A-Z0-9]+(?:-[A-Z0-9]+)+$/.test(transition.transition_id ?? "")) {
        add(`invalid transition id: ${String(transition.transition_id)}`);
      } else if (transitionIds.has(transition.transition_id)) {
        add(`duplicate transition id: ${transition.transition_id}`);
      } else transitionIds.add(transition.transition_id);
      if (!STATES.has(transition.from) || !STATES.has(transition.to)) {
        add(`invalid transition states: ${transition.transition_id}`);
      }
      if (!CLASSIFICATIONS.has(transition.classification)) {
        unclassifiedTransitions += 1;
        add(`unclassified transition: ${transition.transition_id}`);
      }
      if (typeof transition.guard !== "string" || !transition.guard.trim()) {
        add(`empty transition guard: ${transition.transition_id}`);
      }
    }
    if (
      item.current_state === "CLOSED_REGRESSION" &&
      !(item.permanent_regression_refs ?? []).length
    ) {
      add(`closed reproduction has no permanent regression: ${item.reproduction_id}`);
    }
    if (item.current_state === "RETRACTED") {
      if (item.confirmed_bug !== false) {
        add(`retracted reproduction must set confirmed_bug=false: ${item.reproduction_id}`);
      }
      if (item.terminal_classification !== "INVALID_EXPECTED_BEHAVIOR") {
        add(`retracted reproduction has invalid terminal classification: ${item.reproduction_id}`);
      }
      if (item.candidate_classification !== "UNCONFIRMED_BACKEND_ROBUSTNESS_CANDIDATE") {
        add(`retracted reproduction has invalid candidate classification: ${item.reproduction_id}`);
      }
      if (item.terminal_characterization_credit !== 1) {
        add(`retracted reproduction must retain one terminal characterization credit: ${item.reproduction_id}`);
      }
      if ((item.permanent_regression_refs ?? []).length) {
        add(`retracted reproduction cannot have permanent regression refs: ${item.reproduction_id}`);
      }
    }
  }

  if (ledger.confirmed_bugs !== confirmedBugs) {
    add(`confirmed bug counter mismatch: declared=${ledger.confirmed_bugs}, actual=${confirmedBugs}`);
  }

  if (ledger.unclassified_transitions !== unclassifiedTransitions) {
    add(
      `unclassified transition counter mismatch: declared=${ledger.unclassified_transitions}, actual=${unclassifiedTransitions}`,
    );
  }
  return {
    errors,
    stats: {
      reproductions: reproductions.length,
      confirmedBugs,
      transitions: transitionCount,
      unclassifiedTransitions,
    },
  };
}

module.exports = { validateBugReproductionLedger };
