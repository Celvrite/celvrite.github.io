import assert from "node:assert/strict";
import { test } from "node:test";
import { countText, DURATION, stateAt, typingTimes } from "../site/assets/js/demo-timeline.js";

const text = "# Weekend hike\n\n- [ ] Trail map";
const times = typingTimes(text);

test("typing: one time per character, always increasing, about 7 s", () => {
  assert.equal(times.length, text.length);
  assert.ok(times.every((time, i) => i === 0 || time > times[i - 1]));
  assert.ok(Math.abs(times.at(-1) - 7400) < 1);
});

test("course: typed, Ctrl+E, formatted mode, box ticked, end", () => {
  const steps = [];
  for (let time = 0; time <= DURATION; time += 10) {
    const { typed, ...state } = stateAt(time, times);
    const step = JSON.stringify({ all: typed === text.length, ...state });
    if (step !== steps.at(-1)) steps.push(step);
  }
  const step = (all, mode, keys, ticked, done) => JSON.stringify({ all, mode, keys, ticked, done });
  assert.deepEqual(steps, [
    step(false, "raw", false, false, false),
    step(true, "raw", false, false, false),
    step(true, "raw", true, false, false),
    step(true, "rich", true, false, false),
    step(true, "rich", false, false, false),
    step(true, "rich", false, true, false),
    step(true, "rich", false, true, true),
  ]);
});

test("duration: between 11 and 13 s, as validated", () => {
  assert.ok(DURATION >= 11000 && DURATION <= 13000, `${DURATION} ms`);
});

test("counting: same rules as the status bar of Celvrite", () => {
  assert.deepEqual(countText(""), { words: 0, characters: 0 });
  assert.deepEqual(countText("l'entrée du week-end\n8 h"), { words: 5, characters: 23 });
});
