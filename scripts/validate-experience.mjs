import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const schema = JSON.parse(await readFile(path.join(root, "schemas/experience-card.schema.json"), "utf8"));
const required = schema.required;
const domains = schema.properties.domain.enum;
const statuses = schema.properties.status.enum;

export async function validateExperienceCatalog() {
  const errors = [];
  const indexPath = path.join(root, "experience/index.json");
  let index;
  try {
    index = JSON.parse(await readFile(indexPath, "utf8"));
  } catch (error) {
    return [`experience/index.json: ${error.message}`];
  }
  if (!Array.isArray(index.cards) || index.cards.length === 0) return ["experience/index.json: cards must be a non-empty array"];
  const ids = new Map();
  const indexedPaths = new Set();
  for (const relativePath of index.cards) {
    if (typeof relativePath !== "string" || path.isAbsolute(relativePath) || relativePath.includes("..")) {
      errors.push(`Invalid experience card path: ${relativePath}`);
      continue;
    }
    if (indexedPaths.has(relativePath)) errors.push(`Duplicate card path: ${relativePath}`);
    indexedPaths.add(relativePath);
    const filePath = path.join(root, "experience", relativePath);
    let card;
    try {
      card = JSON.parse(await readFile(filePath, "utf8"));
    } catch (error) {
      errors.push(`${relativePath}: ${error.message}`);
      continue;
    }
    for (const key of required) if (!(key in card)) errors.push(`${relativePath}: missing ${key}`);
    if (!/^EXP-\d{4}$/.test(card.id || "")) errors.push(`${relativePath}: invalid id ${card.id}`);
    if (!domains.includes(card.domain)) errors.push(`${relativePath}: invalid domain ${card.domain}`);
    if (!statuses.includes(card.status)) errors.push(`${relativePath}: invalid status ${card.status}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(card.date_verified || "") || Number.isNaN(Date.parse(card.date_verified))) {
      errors.push(`${relativePath}: date_verified must be YYYY-MM-DD`);
    }
    for (const key of ["title", "context", "symptom_or_risk", "root_cause", "solution_and_guardrail", "verification"]) {
      if (typeof card[key] !== "string" || card[key].trim().length < 5) errors.push(`${relativePath}: ${key} must be a useful non-empty string`);
    }
    if (!Array.isArray(card.reusable_scope) || card.reusable_scope.length === 0 || card.reusable_scope.some((scope) => typeof scope !== "string" || !scope.trim())) {
      errors.push(`${relativePath}: reusable_scope must contain at least one scope`);
    }
    if (card.status === "superseded" && !/^EXP-\d{4}$/.test(card.superseded_by || "")) {
      errors.push(`${relativePath}: superseded cards must point to superseded_by`);
    }
    if (ids.has(card.id)) errors.push(`Duplicate experience id ${card.id}: ${ids.get(card.id)} and ${relativePath}`);
    else ids.set(card.id, relativePath);
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await validateExperienceCatalog();
  if (errors.length) {
    process.stderr.write(errors.join("\n") + "\n");
    process.exitCode = 1;
  } else {
    const index = JSON.parse(await readFile(path.join(root, "experience/index.json"), "utf8"));
    process.stdout.write(`Experience catalog valid: ${index.cards.length} indexed cards.\n`);
  }
}
