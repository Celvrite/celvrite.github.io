/** Runs demo.js on the real pages, with a simulated clock and a stand-in for the browser. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { startDemo } from "../site/assets/js/demo.js";
import { DURATION } from "../site/assets/js/demo-timeline.js";
import { readSite } from "../scripts/lib/site.mjs";

const site = readSite();
const clean = (element) => element.textContent.replace(/\s+/g, " ").trim();
/** Text of the window, without what is hidden in the page. */
function textOf(view) {
  const copy = view.cloneNode(true);
  for (const element of copy.querySelectorAll("[hidden]")) element.remove();
  return clean(copy);
}

function open(page, { reduced = false } = {}) {
  const { document } = parseHTML(site.get(page).toString("utf8"));
  let frame = null;
  let now = 0;
  let appear;
  Object.assign(globalThis, {
    document,
    NodeFilter: { SHOW_TEXT: 4 },
    matchMedia: () => ({ matches: reduced, addEventListener() {} }),
    requestAnimationFrame: (action) => (frame = action) && 1,
    cancelAnimationFrame: () => (frame = null),
    IntersectionObserver: class {
      constructor(action) {
        appear = () =>
          action([{ isIntersecting: true, intersectionRatio: 1, intersectionRect: {} }]);
      }
      observe() {}
      disconnect() {}
    },
  });
  const final = textOf(document.querySelector(".demo-window"));
  startDemo();
  const view = document.querySelector(".demo-window");
  return {
    view,
    final,
    appear: () => appear(),
    buttons: [...document.querySelectorAll(".demo-controls button")],
    controls: document.querySelector(".demo-controls"),
    /** Lets the time pass, 50 ms at a time. */
    play(until) {
      for (; now <= until && frame; now += 50) {
        const action = frame;
        frame = null;
        action(now);
      }
    },
    shows: () => view.getAttribute("data-mode"),
    status: () => clean(view.querySelector(".demo-mode")),
  };
}

for (const [page, texts] of [
  ["index.html", ["Source", "Formatted", "PMD, preview", "PMD, source mode", "PMD, preview"]],
  ["fr/index.html", ["Brut", "Formaté", "PMD, aperçu", "PMD, mode brut", "PMD, aperçu"]],
]) {
  test(`demonstration of ${page}: the five steps, then exactly the state of the page`, () => {
    const demo = open(page);
    assert.equal(demo.shows(), "raw");
    assert.equal(demo.controls.hidden, false);
    demo.appear();
    const seen = [];
    for (const time of [3000, 7500, 10500, 13000, 16500]) {
      demo.play(time);
      seen.push(demo.status());
    }
    assert.deepEqual(seen, texts);
    demo.play(DURATION + 200);
    assert.equal(demo.shows(), "preview");
    assert.equal(textOf(demo.view), demo.final);
    assert.equal(demo.buttons[0].getAttribute("aria-disabled"), "true");
    // The last button changes the view, and says what it will do next.
    const before = clean(demo.buttons[2]);
    demo.buttons[2].click();
    assert.equal(demo.shows(), "body");
    assert.notEqual(clean(demo.buttons[2]), before);
    demo.buttons[2].click();
    assert.equal(demo.shows(), "preview");
  });
}

test("demonstration: with less motion, the final state at once and nothing to pause", () => {
  const demo = open("index.html", { reduced: true });
  assert.equal(demo.shows(), "preview");
  assert.equal(textOf(demo.view), demo.final);
  assert.deepEqual(
    demo.buttons.map((button) => button.hidden),
    [true, true, false],
  );
});
