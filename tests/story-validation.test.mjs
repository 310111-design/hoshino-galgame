import test from "node:test";
import assert from "node:assert/strict";
import { STORY } from "../src/story.js";
import { validateStory } from "../scripts/validate-story.mjs";

test("main story satisfies the year arc and node contract", () => {
  assert.deepEqual(validateStory(), []);
  assert.ok(STORY.length >= 12);
  assert.equal(STORY.find((chapter) => chapter.id === "birthday").date, "2028-01-23");
});

test("story validation detects a reordered mainline chapter", () => {
  const changed = structuredClone(STORY);
  changed[2].date = "2027-04-01";
  assert.ok(validateStory(changed).some((error) => error.includes("in strictly increasing date order")));
});

test("story validation detects invalid choice payloads", () => {
  const changed = structuredClone(STORY);
  const choice = changed.flatMap((chapter) => chapter.nodes).find((node) => node.type === "choice");
  choice.options.pop();
  assert.ok(validateStory(changed).some((error) => error.includes("at least two options")));
});

test("story validation prevents branching and affection payloads in flavor choices", () => {
  const changed = structuredClone(STORY);
  const choice = changed.flatMap((chapter) => chapter.nodes).find((node) => node.type === "choice");
  choice.nextChapter = "anniversary";
  choice.options[0].affectionDelta = 1;
  const errors = validateStory(changed);

  assert.ok(errors.some((error) => error.includes("unsupported choice field nextChapter")));
  assert.ok(errors.some((error) => error.includes("unsupported choice field affectionDelta")));
});
