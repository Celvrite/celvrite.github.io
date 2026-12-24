/** Course of the demonstration: pure functions, without the page (tested by Node.js). */

const START = 400; // caret alone in the empty document
const TYPING = 7000;
const KEYS_SHOWN = START + TYPING + 500;
const SWITCH = KEYS_SHOWN + 800;
const KEYS_HIDDEN = SWITCH + 700;
const TICK = SWITCH + 1600;

/** Total duration, in milliseconds. */
export const DURATION = TICK + 1000;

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
    mode: time >= SWITCH ? "rich" : "raw",
    keys: time >= KEYS_SHOWN && time < KEYS_HIDDEN,
    ticked: time >= TICK,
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
