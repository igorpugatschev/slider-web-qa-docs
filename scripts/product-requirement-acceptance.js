#!/usr/bin/env node

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const FILE = "docs/knowledge/product-requirement-acceptance.json";
const SCHEMA = "docs/knowledge/product-requirement-acceptance.schema.json";
const EXPECTED_SOURCE_PACKAGE_SHA256 = "8d5e87bd38eff422c8ac9ce5bbda0ea90139666aa6e7a46bba03e3d617789052";
const EXPECTED_ROW_MEMBERSHIP_SHA256 = "0a1d642319e2e7bab14ad08cd3bb9ab17b3db30a3860d01d6a654fcd19fa9d98";
const canonical = (value) => Array.isArray(value) ? value.map(canonical) : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])])) : value;
const sha = (value) => crypto.createHash("sha256").update(typeof value === "string" ? value : JSON.stringify(canonical(value))).digest("hex");

function validate(document, schema) {
  const errors = [];
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema" || schema.additionalProperties !== false || JSON.stringify(schema.const) !== JSON.stringify(document)) errors.push("closed schema mismatch");
  if (document.schema_version !== "slider-ai-product-requirement-acceptance-v1" || document.status !== "ACCEPTED_PRODUCT_REQUIREMENTS") errors.push("identity drift");
  if (document.source_package?.recommendations_sha256 !== EXPECTED_SOURCE_PACKAGE_SHA256 || document.source_package?.independent_review !== "PASS_NO_P0_P1") errors.push("source package drift");
  if (document.user_statement !== "Принимаю пакет Product-рекомендаций целиком" || document.authority_scope !== "ACCEPT_PRODUCT_DECISIONS_ONLY") errors.push("authority drift");
  if (JSON.stringify(document.decisions?.counts) !== JSON.stringify({ ACCEPT: 5, MERGE: 1, SPLIT: 10, atomic_proposals: 44, split_children: 38 })) errors.push("decision counts drift");
  if (JSON.stringify(document.implementation) !== JSON.stringify({ metrics_changed_by_acceptance: false, product_pass: false, product_verdict: "NOT_ISSUED" })) errors.push("implementation authority drift");
  const rows = document.decisions?.rows || [];
  const ids = rows.map((row) => row.requirement_id);
  if (rows.length !== 16 || new Set(ids).size !== 16) errors.push("row population drift");
  const membership = rows.map((row) => ({ requirement_id: row.requirement_id, recommendation: row.recommendation, atomic_ids: row.atomic_proposals.map((item) => item.atomic_id), merge_target: row.merge_target, proposal_coverage: row.proposal_coverage }));
  if (sha(membership) !== EXPECTED_ROW_MEMBERSHIP_SHA256) errors.push("row membership drift");
  const split = rows.filter((row) => row.recommendation === "SPLIT");
  const children = split.flatMap((row) => row.atomic_proposals);
  if (split.length !== 10 || children.length !== 38 || new Set(children.map((row) => row.atomic_id)).size !== 38) errors.push("split children drift");
  const merge = rows.filter((row) => row.recommendation === "MERGE");
  if (merge.length !== 1 || merge[0].merge_target !== "REQ-EDITOR-OFFLINE-MEDIA-002" || JSON.stringify(merge[0].proposal_coverage) !== JSON.stringify(["OFFLINE-MEDIA-002:OFFLINE-RECONNECT-READBACK"])) errors.push("merge relation drift");
  return errors;
}

function validateFile(root = ROOT) {
  const raw = fs.readFileSync(path.join(root, FILE), "utf8");
  const schemaRaw = fs.readFileSync(path.join(root, SCHEMA), "utf8");
  const document = JSON.parse(raw);
  const schema = JSON.parse(schemaRaw);
  const errors = validate(document, schema);
  if (raw !== `${JSON.stringify(canonical(document))}\n`) errors.push("canonical acceptance bytes drift");
  if (schemaRaw !== `${JSON.stringify(canonical(schema), null, 2)}\n`) errors.push("canonical schema bytes drift");
  return errors;
}

if (require.main === module) {
  const errors = validateFile();
  if (errors.length) { errors.forEach((error) => console.error(`PRODUCT REQUIREMENT ACCEPTANCE ERROR: ${error}`)); process.exitCode = 1; }
  else console.log("PRODUCT REQUIREMENT ACCEPTANCE: PASS 16 decisions / 38 split children");
}

module.exports = { canonical, validate, validateFile };
