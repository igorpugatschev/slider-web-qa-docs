const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const {
  renderCatalog,
  validateManifest,
} = require("../state-machine-catalog.js");

function writeDuplicateTransitionFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "state-machine-catalog-"));
  const directory = path.join(root, "docs", "models", "state-machines");
  fs.mkdirSync(directory, { recursive: true });

  for (const file of ["first-flow.puml", "second-flow.puml"]) {
    fs.writeFileSync(
      path.join(directory, file),
      `@startuml\nSM-EDITOR-TEMPLATE\nTR-EDITOR-TEMPLATE-001\n@enduml\n`,
    );
  }

  fs.writeFileSync(
    path.join(directory, "state-machines.json"),
    `${JSON.stringify(
      {
        schema_version: 1,
        generated_catalog: "docs/models/state-machines/catalog.md",
        flows: [
          {
            id: "SM-EDITOR-TEMPLATE",
            title: "Первый flow",
            file: "first-flow.puml",
            status: "accepted",
            functional_layers: [],
            source_repositories: [],
            source_sha: {},
            last_verified: "2026-07-28",
            requirements: [],
            test_cases: [],
            automation_nodes: [],
            manual_gaps: [],
            transitions: [{ id: "TR-EDITOR-TEMPLATE-001" }],
          },
          {
            id: "SM-EDITOR-SECOND",
            title: "Второй flow",
            file: "second-flow.puml",
            status: "accepted",
            functional_layers: [],
            source_repositories: [],
            source_sha: {},
            last_verified: "2026-07-28",
            requirements: [],
            test_cases: [],
            automation_nodes: [],
            manual_gaps: [],
            transitions: [{ id: "TR-EDITOR-TEMPLATE-001" }],
          },
        ],
      },
      null,
      2,
    )}\n`,
  );

  return root;
}

test("rejects duplicate transition IDs across flows", () => {
  const fixtureRoot = writeDuplicateTransitionFixture();

  assert.throws(
    () => validateManifest(fixtureRoot),
    /duplicate transition id: TR-EDITOR-TEMPLATE-001/,
  );

  const taskIdentityRoot = writeDuplicateTransitionFixture();
  const manifestFile = path.join(
    taskIdentityRoot,
    "docs",
    "models",
    "state-machines",
    "state-machines.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows = [manifest.flows[0]];
  manifest.flows[0].transitions = [{ id: "TR-EDITOR-TEMPLATE-27110" }];
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

  assert.throws(
    () => validateManifest(taskIdentityRoot),
    /task identity in transition id: TR-EDITOR-TEMPLATE-27110/,
  );
});

test("rejects a free-text basis/backlog gap reference", () => {
  const fixtureRoot = writeDuplicateTransitionFixture();
  const manifestFile = path.join(
    fixtureRoot,
    "docs",
    "models",
    "state-machines",
    "state-machines.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows = [manifest.flows[0]];
  manifest.flows[0].basis_gap_refs = ["нужно придумать требование"];
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

  assert.throws(
    () => validateManifest(fixtureRoot),
    /flow has invalid basis\/backlog gap reference: SM-EDITOR-TEMPLATE/,
  );
});

test("rejects an unknown stable basis/backlog gap ID", () => {
  const fixtureRoot = writeDuplicateTransitionFixture();
  const manifestFile = path.join(
    fixtureRoot,
    "docs",
    "models",
    "state-machines",
    "state-machines.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows = [manifest.flows[0]];
  manifest.flows[0].basis_gap_refs = ["AUTO-999"];
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

  assert.throws(
    () => validateManifest(fixtureRoot),
    /flow references unknown basis\/backlog gap: SM-EDITOR-TEMPLATE: AUTO-999/,
  );
});

test("rejects a transition with no relational consumer", () => {
  const fixtureRoot = writeDuplicateTransitionFixture();
  const manifestFile = path.join(
    fixtureRoot,
    "docs",
    "models",
    "state-machines",
    "state-machines.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows = [manifest.flows[0]];
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

  assert.throws(
    () => validateManifest(fixtureRoot),
    /state-machine relational orphans: 1/,
  );
});

test("accepts existing suffixed backlog ID AUTO-080A as a consumer", () => {
  const fixtureRoot = writeDuplicateTransitionFixture();
  const manifestFile = path.join(
    fixtureRoot,
    "docs",
    "models",
    "state-machines",
    "state-machines.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  manifest.flows = [manifest.flows[0]];
  manifest.flows[0].transitions[0].basis_gap_refs = ["AUTO-080A"];
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  const gapsDirectory = path.join(fixtureRoot, "docs", "gaps");
  fs.mkdirSync(gapsDirectory, { recursive: true });
  fs.writeFileSync(path.join(gapsDirectory, "automation-backlog.md"), "| AUTO-080A | fixture |\n");

  const result = validateManifest(fixtureRoot);
  assert.equal(result.stats.relationalOrphans, 0);
});

test("validates a manifest and renders a deterministic catalog", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "state-machine-catalog-"));
  const directory = path.join(root, "docs", "models", "state-machines");
  fs.mkdirSync(directory, { recursive: true });
  const gapsDirectory = path.join(root, "docs", "gaps");
  fs.mkdirSync(gapsDirectory, { recursive: true });
  fs.writeFileSync(path.join(gapsDirectory, "automation-backlog.md"), "| AUTO-001 | fixture |\n");
  fs.writeFileSync(
    path.join(directory, "zeta-flow.puml"),
    [
      "@startuml",
      "SM-EDITOR-ZETA",
      "TR-EDITOR-ZETA-001",
      "TR-EDITOR-ZETA-002",
      "@enduml",
      "",
    ].join("\n"),
  );
  fs.writeFileSync(
    path.join(directory, "alpha-flow.puml"),
    ["@startuml", "SM-EDITOR-ALPHA", "TR-EDITOR-ALPHA-001", "@enduml", ""].join(
      "\n",
    ),
  );
  fs.writeFileSync(
    path.join(directory, "state-machines.json"),
    `${JSON.stringify(
      {
        schema_version: 1,
        generated_catalog: "docs/models/state-machines/catalog.md",
        flows: [
          {
            id: "SM-EDITOR-ZETA",
            title: "Zeta flow",
            file: "zeta-flow.puml",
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
                id: "TR-EDITOR-ZETA-002",
                status: "accepted",
                requirements: ["REQ-EDITOR-ZETA-002"],
                disposition: "AUTOMATED",
                endpoint: "/zeta/second",
                test_cases: ["TC-EDITOR-ZETA-002"],
                automation_nodes: ["tests/zeta.py::test_second"],
              },
              {
                id: "TR-EDITOR-ZETA-001",
                status: "accepted",
                requirements: ["REQ-EDITOR-ZETA-001"],
                disposition: "MANUAL",
                endpoint: "/zeta/first",
                test_cases: ["TC-EDITOR-ZETA-001"],
                automation_nodes: ["tests/zeta.py::test_first"],
                basis_gap_refs: ["AUTO-001"],
              },
            ],
          },
          {
            id: "SM-EDITOR-ALPHA",
            title: "Alpha flow",
            file: "alpha-flow.puml",
            status: "needs-refresh",
            functional_layers: ["dashboard"],
            source_repositories: [],
            source_sha: {},
            last_verified: "2026-07-28",
            requirements: ["REQ-EDITOR-ALPHA-001"],
            test_cases: ["TC-EDITOR-ALPHA-001"],
            automation_nodes: ["tests/alpha.py::test_flow"],
            manual_gaps: [],
            transitions: [{ id: "TR-EDITOR-ALPHA-001", test_cases: ["TC-EDITOR-ALPHA-001"] }],
          },
        ],
      },
      null,
      2,
    )}\n`,
  );

  const { manifest, flows } = validateManifest(root);
  const catalog = renderCatalog(manifest);

  const manifestFile = path.join(directory, "state-machines.json");
  const fixtureManifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  const acceptedTransition = fixtureManifest.flows[0].transitions[0];

  acceptedTransition.requirements = [];
  fs.writeFileSync(manifestFile, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  assert.throws(
    () => validateManifest(root),
    /accepted transition has no requirement: TR-EDITOR-ZETA-002/,
  );

  acceptedTransition.requirements = [""];
  fs.writeFileSync(manifestFile, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  assert.throws(
    () => validateManifest(root),
    /accepted transition has no requirement: TR-EDITOR-ZETA-002/,
  );

  acceptedTransition.requirements = [null];
  fs.writeFileSync(manifestFile, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  assert.throws(
    () => validateManifest(root),
    /accepted transition has no requirement: TR-EDITOR-ZETA-002/,
  );

  acceptedTransition.requirements = ["REQ-EDITOR-ZETA-002"];
  delete acceptedTransition.disposition;
  fs.writeFileSync(manifestFile, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  assert.throws(
    () => validateManifest(root),
    /accepted transition has no disposition: TR-EDITOR-ZETA-002/,
  );

  acceptedTransition.disposition = "manual";
  fs.writeFileSync(manifestFile, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  assert.throws(
    () => validateManifest(root),
    /accepted transition has invalid disposition: TR-EDITOR-ZETA-002: manual/,
  );

  assert.deepEqual(flows.map((flow) => flow.id), [
    "SM-EDITOR-ALPHA",
    "SM-EDITOR-ZETA",
  ]);
  for (const section of [
    "## Functional layers",
    "## Endpoints",
    "## Requirements",
    "## Test cases",
    "## Automation nodes",
    "## Basis/backlog gap references",
  ]) {
    assert.ok(catalog.includes(section), `missing ${section}`);
  }
  assert.ok(
    catalog.indexOf("TR-EDITOR-ZETA-001") <
      catalog.indexOf("TR-EDITOR-ZETA-002"),
  );
  assert.ok(
    catalog.indexOf("| SM-EDITOR-ALPHA |") <
      catalog.indexOf("| SM-EDITOR-ZETA |"),
  );
  assert.ok(catalog.includes("| SM-EDITOR-ZETA | TR-EDITOR-ZETA-001 | AUTO-001 |"));
});
