import assert from "node:assert/strict";
import { test } from "node:test";
import { countText, DURATION, stateAt, typingTimes } from "../site/assets/js/demo-timeline.js";

const text = "# Weekend hike\n\n- [ ] Trail map";
const times = typingTimes(text);

test("typing: one time per character, always increasing, about 5 s", () => {
  assert.equal(times.length, text.length);
  assert.ok(times.every((time, i) => i === 0 || time > times[i - 1]));
  assert.ok(Math.abs(times.at(-1) - 5400) < 1);
});

test("course: a note in both modes, then a PMD file changed in its body", () => {
  const steps = [];
  for (let time = 0; time <= DURATION; time += 10) {
    const { mode, ticked, hour, done } = stateAt(time, times);
    const step = [mode, ticked ? "ticked" : "", hour, done ? "end" : ""].filter(Boolean).join(" ");
    if (step !== steps.at(-1)) steps.push(step);
  }
  assert.deepEqual(steps, [
    "raw before",
    "rich before",
    "rich ticked before",
    "preview ticked before",
    "body ticked before",
    "body ticked erased",
    "body ticked after",
    "preview ticked after",
    "preview ticked after end",
  ]);
});

test("Ctrl+E: shown around each change of mode, not when the PMD file opens", () => {
  const shown = [];
  for (let time = 0; time <= DURATION; time += 10) {
    const { mode, keys } = stateAt(time, times);
    if (keys && stateAt(time - 10, times).mode !== mode) shown.push(mode);
  }
  assert.deepEqual(shown, ["rich", "body", "preview"]);
  assert.equal(stateAt(9800, times).keys, false);
  // Everything is typed before the first Ctrl+E.
  assert.equal(stateAt(5800, times).typed, text.length);
});

test("duration: 17 s, plus or minus 1 s, as validated", () => {
  assert.ok(DURATION >= 16000 && DURATION <= 18000, `${DURATION} ms`);
});

test("counting: same rules as the status bar of Celvrite", () => {
  assert.deepEqual(countText(""), { words: 0, characters: 0 });
  assert.deepEqual(countText("l'entrée du week-end\n8 h"), { words: 5, characters: 23 });
});
