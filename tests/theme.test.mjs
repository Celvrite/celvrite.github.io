/** Runs theme.js as the browser does, with a small stand-in for the page. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { THEME_LABELS } from "../scripts/lib/checks.mjs";
import { readSite } from "../scripts/lib/site.mjs";

const script = readSite().get("assets/js/theme.js").toString("utf8");

function open({ dark = false, saved = null, refused = false, language = "en" } = {}) {
  const stored = new Map(saved ? [["theme", saved]] : []);
  const access = (action) => {
    if (refused) throw new Error("storage refused");
    return action();
  };
  const attributes = new Map(
    Object.entries(THEME_LABELS[language]).map(([next, label]) => [`data-label-${next}`, label]),
  );
  const button = {
    hidden: true,
    dataset: {},
    addEventListener: (_, action) => (button.click = action),
    getAttribute: (name) => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
  };
  const system = { matches: dark, addEventListener: (_, action) => (system.changed = action) };
  const root = { dataset: {} };
  let ready;
  runInNewContext(script, {
    matchMedia: () => system,
    localStorage: {
      getItem: (key) => access(() => stored.get(key) ?? null),
      setItem: (key, value) => access(() => stored.set(key, value)),
      removeItem: (key) => access(() => stored.delete(key)),
    },
    document: {
      documentElement: root,
      querySelector: () => button,
      addEventListener: (_, action) => (ready = action),
    },
  });
  const before = root.dataset.theme;
  ready();
  return { root, button, system, stored, before, label: () => attributes.get("aria-label") };
}

for (const language of ["en", "fr"]) {
  const texts = THEME_LABELS[language];
  test(`theme button (${language}): its text says what the next click does, in the three states`, () => {
    for (const [dark, first] of [
      [false, "dark"],
      [true, "light"],
    ]) {
      const page = open({ dark, language });
      assert.equal(page.button.hidden, false);
      const says = (next) => {
        assert.equal(page.label(), texts[next]);
        assert.equal(page.button.title, texts[next]);
        assert.equal(page.button.dataset.next, next);
      };
      says(first);
      page.button.click();
      assert.equal(page.root.dataset.theme, first);
      assert.equal(page.stored.get("theme"), first);
      says("system");
      page.button.click();
      assert.equal(page.root.dataset.theme, undefined);
      assert.equal(page.stored.size, 0);
      says(first);
    }
  });
}

test("theme: the forced theme is set before the page is drawn", () => {
  assert.equal(open({ saved: "dark" }).before, "dark");
  assert.equal(open({ dark: true, saved: "light" }).before, "light");
  assert.equal(open({ saved: "blue" }).before, undefined);
});

test("theme: the system changes while the page is open", () => {
  const page = open();
  page.system.matches = true;
  page.system.changed();
  assert.equal(page.label(), THEME_LABELS.en.light);
});

test("theme: the button still works when the browser refuses to store", () => {
  const page = open({ refused: true });
  page.button.click();
  assert.equal(page.root.dataset.theme, "dark");
  page.button.click();
  assert.equal(page.root.dataset.theme, undefined);
});
