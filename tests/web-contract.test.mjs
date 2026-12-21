import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { access, readFile } from "node:fs/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("web entrypoint keeps all critical runtime resources local and present", async () => {
  const html = await readFile(path.join(root, "src/index.html"), "utf8");
  for (const localPath of ["./styles.css", "./ui-theme.css", "./main.js", "./assets/hoshino.svg", "./assets/favicon.svg"]) {
    assert.ok(html.includes(localPath), `missing local reference ${localPath}`);
    await access(path.join(root, "src", localPath.slice(2)));
  }
  const main = await readFile(path.join(root, "src/main.js"), "utf8");
  assert.match(main, /from ["']\.\/story\.js["']/);
  assert.match(main, /from ["']\.\/settings\.js["']/);
  assert.match(main, /from ["']\.\/progress-state\.js["']/);
  await access(path.join(root, "src/story.js"));
  await access(path.join(root, "src/settings.js"));
  await access(path.join(root, "src/progress-state.js"));
  assert.doesNotMatch(html, /<(?:script|link|img)[^>]+(?:src|href)=["']https?:\/\//i);
});

test("dialogue text can receive keyboard focus for scrolling on short screens", async () => {
  const html = await readFile(path.join(root, "src/index.html"), "utf8");
  const dialogue = html.match(/<div\b[^>]*\bid="dialog-text"[^>]*>/)?.[0] || "";
  assert.match(dialogue, /\btabindex="0"/);
  assert.match(dialogue, /\brole="region"/);
  assert.match(dialogue, /\baria-label="對話內容"/);
});
