/** Course of the demonstration: pure functions, without the page (tested by Node.js). */

// A note is typed, Ctrl+E shows it formatted, a box is ticked.
const START = 400; // caret alone in the empty document
const TYPING = 5000;
const FORMATTED = 6600;
const TICK = 8200;
// A PMD file opens in its preview; Ctrl+E shows its body, where the time is changed; Ctrl+E.
const OPEN = 9800;
const BODY = 12400;
const ERASE = 13600;
const CHANGE = 14000;
const PREVIEW = 15400;

/** Total duration, in milliseconds. */
export const DURATION = 17000;

/** What is shown from each time on: the four views of the window. */
const VIEWS = [
  [0, "raw"],
  [FORMATTED, "rich"],
  [OPEN, "preview"],
  [BODY, "body"],
  [PREVIEW, "preview"],
];
/** Ctrl+E is shown a little before each change of mode, and a little after. */
const KEYS = [FORMATTED, BODY, PREVIEW];

/** Time at which each character of the text appears; a new line takes longer. */
export function typingTimes(text) {
  const weights = [...text].map((c) => (c === "\n" ? 5 : /[\s.,]/.test(c) ? 1.6 : 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let spent = 0;
  return weights.map((weight) => START + (TYPING * (spent += weight)) / total);
}

/** What the window shows at a given time. */
export function stateAt(time, times) {
  const next = times.findIndex((t) => t > time);
  return {
    typed: next < 0 ? times.length : next,
    mode: VIEWS.findLast(([from]) => from <= time)[1],
    keys: KEYS.some((at) => time >= at - 800 && time < at + 700),
    ticked: time >= TICK,
    hour: time < ERASE ? "before" : time < CHANGE ? "erased" : "after",
    done: time >= DURATION,
  };
}

/** Same counting as the status bar of Celvrite (src/markdown/stats.ts). */
export function countText(text) {
  return {
    words: text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0,
    characters: [...text].filter((c) => c !== "\n").length,
  };
}
