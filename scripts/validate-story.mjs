import path from "node:path";
import { fileURLToPath } from "node:url";
import { STORY } from "../src/story.js";

const speakers = new Set(["星野", "主角", "主角・內心", "旁白"]);
const seasons = new Set(["春", "夏", "秋", "冬"]);
const choiceFields = new Set(["type", "prompt", "options"]);
const choiceOptionFields = new Set(["label", "text", "speaker", "expression"]);
const isRealISODate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

export function validateStory(story = STORY) {
  const errors = [];
  const chapterIds = new Set();
  const memoryIds = new Set();
  if (!Array.isArray(story) || story.length < 12) return ["Story must contain at least 12 chapters, including the prologue."];
  for (const [chapterIndex, chapter] of story.entries()) {
    const prefix = `chapter[${chapterIndex}]${chapter.id ? ` ${chapter.id}` : ""}`;
    if (!chapter.id || chapterIds.has(chapter.id)) errors.push(`${prefix}: missing or duplicate chapter id`);
    chapterIds.add(chapter.id);
    if (!chapter.title || !chapter.summary) errors.push(`${prefix}: title and summary are required`);
    if (!seasons.has(chapter.season)) errors.push(`${prefix}: unknown season ${chapter.season}`);
    if (!isRealISODate(chapter.date)) errors.push(`${prefix}: invalid ISO date`);
    if (!Array.isArray(chapter.nodes) || chapter.nodes.length < 2) {
      errors.push(`${prefix}: must contain scene and story nodes`);
      continue;
    }
    if (!chapter.nodes.some((node) => node.type === "scene")) errors.push(`${prefix}: must include a scene node`);
    for (const [nodeIndex, node] of chapter.nodes.entries()) {
      const at = `${prefix} node[${nodeIndex}]`;
      if (node.type === "scene") {
        for (const key of ["background", "location", "time", "weather"]) if (!node[key]) errors.push(`${at}: scene missing ${key}`);
      } else if (node.type === "line") {
        if (!speakers.has(node.speaker)) errors.push(`${at}: unknown speaker ${node.speaker}`);
        if (typeof node.text !== "string" || !node.text.trim()) errors.push(`${at}: line text is empty`);
      } else if (node.type === "message") {
        if (!node.from || typeof node.text !== "string" || !node.text.trim()) errors.push(`${at}: message requires sender and text`);
      } else if (node.type === "choice") {
        for (const key of Object.keys(node)) {
          if (!choiceFields.has(key)) errors.push(`${at}: unsupported choice field ${key}`);
        }
        if (!node.prompt || !Array.isArray(node.options) || node.options.length < 2) errors.push(`${at}: choice requires a prompt and at least two options`);
        for (const [optionIndex, option] of (node.options || []).entries()) {
          if (!option || typeof option !== "object" || Array.isArray(option)) {
            errors.push(`${at} option[${optionIndex}]: choice option must be an object`);
            continue;
          }
          for (const key of Object.keys(option)) {
            if (!choiceOptionFields.has(key)) errors.push(`${at} option[${optionIndex}]: unsupported choice field ${key}`);
          }
          if (!option.label?.trim() || !option.text?.trim()) errors.push(`${at} option[${optionIndex}]: label and response text are required`);
        }
      } else if (node.type === "memory") {
        if (!node.id || memoryIds.has(node.id)) errors.push(`${at}: missing or duplicate memory id ${node.id}`);
        memoryIds.add(node.id);
        if (!node.title || !node.background || !node.caption) errors.push(`${at}: memory title, background and caption are required`);
      } else errors.push(`${at}: unknown node type ${node.type}`);
    }
  }
  const main = story.slice(1);
  for (let index = 1; index < main.length; index += 1) {
    if (Date.parse(main[index].date) <= Date.parse(main[index - 1].date)) {
      errors.push(`Main chapters must be in strictly increasing date order: ${main[index - 1].id} -> ${main[index].id}`);
    }
  }
  if (main[0]?.season !== "春" || main.at(-1)?.season !== "春") errors.push("Main story must begin and end in spring.");
  const birthday = story.find((chapter) => chapter.id === "birthday");
  if (!birthday || birthday.date.slice(5) !== "01-23") errors.push("Hoshino's birthday chapter must be dated January 23.");
  if (!story.some((chapter) => chapter.id === "anniversary")) errors.push("The one-year main story requires its anniversary ending chapter.");
  if ([...seasons].some((season) => !main.some((chapter) => chapter.season === season))) errors.push("Main story must cover all four seasons.");
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validateStory();
  if (errors.length) {
    process.stderr.write(errors.join("\n") + "\n");
    process.exitCode = 1;
  } else {
    const nodeCount = STORY.reduce((count, chapter) => count + chapter.nodes.length, 0);
    process.stdout.write(`Story valid: ${STORY.length} chapters, ${nodeCount} nodes, ${STORY.length - 1} chronological main chapters.\n`);
  }
}
