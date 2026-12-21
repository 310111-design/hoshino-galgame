import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, copyFile, readdir, rm, stat, writeFile } from "node:fs/promises";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(projectRoot, "src");
const siteRoot = path.join(projectRoot, "site");

if (siteRoot !== path.join(projectRoot, "site") || path.dirname(siteRoot) !== projectRoot) {
  throw new Error("Refusing to build outside the project site/ directory.");
}

async function copyTree(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source)) {
    const from = path.join(source, entry);
    const to = path.join(destination, entry);
    const entryStat = await stat(from);
    if (entryStat.isDirectory()) await copyTree(from, to);
    else await copyFile(from, to);
  }
}

await rm(siteRoot, { recursive: true, force: true });
await copyTree(sourceRoot, siteRoot);
await writeFile(path.join(siteRoot, ".nojekyll"), "", "utf8");
const required = ["index.html", "main.js", "story.js", "settings.js", "progress-state.js", "styles.css", "ui-theme.css", "assets/hoshino.svg", "assets/favicon.svg"];
for (const file of required) {
  const filePath = path.join(siteRoot, file);
  if (!(await stat(filePath)).isFile()) throw new Error(`Build output is missing ${file}`);
}
process.stdout.write(`Built ${required.length} required files for GitHub Pages from src/ into site/.\n`);
