/**
 * Checks specific to this site. Every function receives the site as a Map
 * (path -> Buffer) and returns a list of messages, empty when all is well: the tests
 * can thus check that a fault introduced on purpose is found.
 */
import { createHash } from "node:crypto";
import { parse } from "node-html-parser";
import { parse as parseYaml } from "yaml";
import { countText } from "../../site/assets/js/demo-timeline.js";
import { composeOgSvg, OG_PAGES, OG_SIZE } from "../og-images.mjs";
import { checkFingerprints } from "./fingerprints.mjs";

export const ORIGIN = "https://celvrite.github.io";

/** The same page in both languages. A new page is added here, and only here. */
export const PAIRS = [
  { en: "index.html", fr: "fr/index.html" },
  { en: "download/index.html", fr: "fr/telechargement/index.html" },
  { en: "docs/index.html", fr: "fr/documentation/index.html" },
  { en: "whats-new/index.html", fr: "fr/nouveautes/index.html" },
];
export const PAGES = [...PAIRS.flatMap(({ en, fr }) => [en, fr]), "404.html"];

/** Nothing but the files of the site, no inline script or style, no form. */
export const CSP =
  "default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; " +
  "base-uri 'none'; form-action 'none'";

/** Text and background pairs that are the same in both themes, with the minimum ratio (WCAG AA). */
export const CONTRASTS = [
  ...["white", "mist", "mint", "mint-light"].flatMap((front) =>
    ["night", "night-raised", "night-glow", "glow-blue", "glow-green"].map((back) => [
      front,
      back,
      4.5,
    ]),
  ),
  ["night", "mint", 4.5],
  ["night", "mint-light", 4.5],
  ["night", "white", 4.5],
  ["white", "blue", 4.5],
  ["night-line", "night", 3],
  ["band-line", "night", 3],
  ["band-line", "glow-blue", 3],
  ["app-text", "night", 4.5],
  ["app-text", "night-raised", 4.5],
  ["app-muted", "night", 4.5],
  ["app-muted", "night-raised", 4.5],
  ["app-muted", "app-deep", 4.5],
  ["app-markup", "night", 4.5],
  ["app-page-text", "app-page", 4.5],
];

/** Pairs measured in the light theme and in the dark theme. */
export const THEME_CONTRASTS = [
  ...["text", "text-soft", "link", "link-hover"].flatMap((front) => [
    [front, "surface", 4.5],
    [front, "card", 4.5],
  ]),
  ["text", "tint", 4.5],
  ["text-soft", "tint", 4.5],
  ["link", "tint", 4.5],
  ["control", "surface", 3],
  ["control", "card", 3],
];

const text = (site, path) => site.get(path).toString("utf8");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const byExtension = (site, extension) => [...site.keys()].filter((p) => p.endsWith(extension));

/** Address of a page ("fr/index.html" -> "/fr/"). */
const addressOf = (page) => `/${page.replace(/index\.html$/, "")}`;

/** English address of the same page: "/fr/telechargement/#check" -> "/download/#check". */
function inEnglish(address) {
  const [pathname, hash] = address.split("#");
  const pair = PAIRS.find(({ fr }) => addressOf(fr) === pathname);
  return (pair ? addressOf(pair.en) : pathname) + (hash === undefined ? "" : `#${hash}`);
}

/** File served for an address of the site ("/fr/" -> "fr/index.html"). */
function servedFile(pathname) {
  const path = decodeURIComponent(pathname).slice(1);
  return path === "" || path.endsWith("/") ? `${path}index.html` : path;
}

/** Internal addresses: existing file, existing anchor, always written from the root. */
export function checkLinks(site) {
  const problems = [];
  for (const page of PAGES) {
    const document = parse(text(site, page));
    const addresses = [
      ...document.querySelectorAll("[href]").map((e) => e.getAttribute("href")),
      ...document.querySelectorAll("[src]").map((e) => e.getAttribute("src")),
      ...document
        .querySelectorAll("[srcset]")
        .flatMap((e) => e.getAttribute("srcset").split(","))
        .map((candidate) => candidate.trim().split(/\s+/)[0]),
      ...document
        .querySelectorAll("meta[property='og:image'], meta[property='og:url']")
        .map((e) => e.getAttribute("content")),
    ];
    for (const address of addresses) {
      let url;
      try {
        url = new URL(address, `${ORIGIN}/${page}`);
      } catch {
        problems.push(`${page}: invalid address "${address}"`);
        continue;
      }
      if (url.origin !== ORIGIN) {
        if (url.protocol !== "https:") problems.push(`${page}: "${address}" is not https`);
        continue;
      }
      if (!/^(\/(?!\/)|#|https:)/.test(address)) {
        problems.push(`${page}: "${address}" must start with "/" (404.html is served anywhere)`);
      }
      const file = servedFile(url.pathname);
      if (!site.has(file)) {
        problems.push(`${page}: "${address}" leads to a missing file (${file})`);
      } else if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (!parse(text(site, file)).getElementById(id)) {
          problems.push(`${page}: no element with the id "${id}" in ${file}`);
        }
      }
    }
  }
  return problems;
}

/** Nothing loaded from another site, nothing inline, exact policy in every page. */
export function checkResources(site) {
  const problems = [];
  const local = (address) => address.startsWith("/") && !address.startsWith("//");
  for (const page of PAGES) {
    const document = parse(text(site, page), { comment: false });
    const policies = document.querySelectorAll("meta[http-equiv='Content-Security-Policy']");
    if (policies.length !== 1 || policies[0].getAttribute("content") !== CSP) {
      problems.push(`${page}: the content security policy is missing or different`);
    }
    for (const element of document.querySelectorAll("*")) {
      const tag = element.rawTagName.toLowerCase();
      if (["iframe", "object", "embed", "base", "form", "style"].includes(tag)) {
        problems.push(`${page}: <${tag}> is not allowed`);
      }
      if (tag === "script" && !element.getAttribute("src")) {
        problems.push(`${page}: inline script`);
      }
      for (const name of Object.keys(element.attributes)) {
        if (/^on/i.test(name) || name === "style") problems.push(`${page}: attribute "${name}"`);
      }
      const loaded = [element.getAttribute("src"), element.getAttribute("poster")];
      loaded.push(...(element.getAttribute("srcset") ?? "").split(",").map((c) => c.trim()));
      if (tag === "link" && !["canonical", "alternate"].includes(element.getAttribute("rel"))) {
        loaded.push(element.getAttribute("href"));
      }
      for (const address of loaded.filter(Boolean)) {
        if (!local(address)) problems.push(`${page}: "${address}" is not a file of the site`);
      }
    }
  }
  for (const path of byExtension(site, ".css")) {
    const css = text(site, path).replace(/\/\*[\s\S]*?\*\//g, "");
    if (/@import/i.test(css)) problems.push(`${path}: @import is not allowed`);
    for (const [, address] of css.matchAll(/url\(\s*["']?([^"')]+)/gi)) {
      if (!local(address)) problems.push(`${path}: "${address}" is not a file of the site`);
      else if (!site.has(servedFile(address))) problems.push(`${path}: "${address}" is missing`);
    }
  }
  for (const path of byExtension(site, ".svg")) {
    const svg = text(site, path).replace('xmlns="http://www.w3.org/2000/svg"', "");
    if (/https?:|<script|<style|<foreignObject|href=|\son\w+=/i.test(svg)) {
      problems.push(`${path}: a drawing must not load or run anything`);
    }
  }
  for (const path of byExtension(site, ".js").filter((p) => p.startsWith("assets/"))) {
    const forbidden =
      /https?:\/\/|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|\b(local|session)Storage\b|\beval\s*\(/;
    // One exception: the theme chosen by the visitor, in the script of the theme only.
    const allowed =
      path === "assets/js/theme.js" ? /\blocalStorage\.(get|set|remove)Item\("theme"[,)]/g : /$^/g;
    const found = text(site, path).replace(allowed, "").match(forbidden);
    if (found) problems.push(`${path}: "${found[0]}" is not allowed`);
  }
  return problems;
}

/** The only element that one language has and the other does not. */
const FRENCH_ONLY = "p#.screenshots-language";

/** Same structure, same links, same commands and same metadata in both languages. */
export function checkLanguages(site) {
  return PAIRS.flatMap((pair) =>
    checkPair(site, pair).map((problem) => `${pair.en} / ${pair.fr}: ${problem}`),
  );
}

function checkPair(site, pair) {
  const problems = [];
  const describe = (page) => {
    const document = parse(text(site, page), { comment: false });
    const body = document
      .querySelectorAll("body *")
      .map((e) => `${e.rawTagName}#${e.id ?? ""}.${e.getAttribute("class") ?? ""}`);
    const outside = document
      .querySelectorAll("a[href^='https:']")
      .map((e) => e.getAttribute("href"));
    const images = document.querySelectorAll("img").map((e) => e.getAttribute("src"));
    const inside = document
      .querySelectorAll("a[href^='#'], a[href^='/']")
      .filter((e) => !e.hasAttribute("hreflang"))
      .map((e) => inEnglish(e.getAttribute("href")));
    // The only word that differs in a command: what it displays for a wrong file.
    const code = document
      .querySelectorAll("pre, code, time")
      .map((e) => e.getAttribute("datetime") ?? e.text.replace("'ÉCHEC'", "'FAILED'"));
    const labels = document
      .querySelectorAll("[data-label]")
      .map((e) => e.getAttribute("data-label"));
    const meta = document
      .querySelectorAll("meta")
      .map((e) => e.getAttribute("property") ?? e.getAttribute("name") ?? "");
    return { document, body, outside, inside, code, labels, images, meta };
  };
  const pages = { en: describe(pair.en), fr: describe(pair.fr) };
  const only = pages.fr.body.indexOf(FRENCH_ONLY);
  if (only >= 0) pages.fr.body.splice(only, 1);
  else if (pages.fr.images.some((src) => src.startsWith("/assets/screenshots/"))) {
    problems.push("fr: the note about the language of the screenshots is missing");
  }
  for (const part of ["body", "outside", "inside", "code", "labels", "images", "meta"]) {
    const { [part]: en } = pages.en;
    const { [part]: fr } = pages.fr;
    const at = Array.from({ length: Math.max(en.length, fr.length) }, (_, i) => i).find(
      (i) => en[i] !== fr[i],
    );
    if (at !== undefined) {
      problems.push(`the two languages differ (${part}): "${en[at]}" / "${fr[at]}"`);
    }
  }
  const [en, fr] = [pair.en, pair.fr].map((page) => ORIGIN + addressOf(page));
  const addresses = { en, fr, "x-default": en };
  for (const [language, { document }] of Object.entries(pages)) {
    const other = language === "en" ? "fr" : "en";
    if (document.querySelector("html").getAttribute("lang") !== language) {
      problems.push(`${language}: wrong lang on <html>`);
    }
    if (
      document.querySelector("link[rel='canonical']")?.getAttribute("href") !== addresses[language]
    ) {
      problems.push(`${language}: wrong canonical address`);
    }
    const shared = document.querySelector("meta[property='og:url']")?.getAttribute("content");
    if (shared !== addresses[language]) problems.push(`${language}: wrong og:url`);
    for (const [code, address] of Object.entries(addresses)) {
      const link = document.querySelector(`link[rel='alternate'][hreflang='${code}']`);
      if (link?.getAttribute("href") !== address) problems.push(`${language}: hreflang ${code}`);
    }
    const change = document.querySelector(`a[hreflang='${other}']`);
    if (change?.getAttribute("href") !== new URL(addresses[other]).pathname) {
      problems.push(`${language}: no visible link to the other language`);
    }
    if (change?.getAttribute("lang") !== other) {
      problems.push(`${language}: the link to the other language has no lang attribute`);
    }
    if (document.querySelectorAll("h1").length !== 1)
      problems.push(`${language}: one <h1> expected`);
    for (const name of ["description", "og:title", "og:description", "og:image", "og:image:alt"]) {
      const meta = document.querySelector(`meta[name='${name}'], meta[property='${name}']`);
      if (!meta?.getAttribute("content")) problems.push(`${language}: ${name} is missing`);
    }
  }
  return problems;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The blocks of site.css that may contain colors: light, dark by the system, dark forced. */
const THEMES = [
  /^:root\s*\{([^}]*)\}/m,
  /@media screen and \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}/,
  /@media screen \{\s*:root\[data-theme="dark"\]\s*\{([^}]*)\}/,
];

/** Colors only in the blocks of the themes, and enough contrast for each pair, in both. */
export function checkColors(site) {
  const problems = [];
  let css = text(site, "assets/css/site.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const [light, bySystem, forced] = THEMES.map((pattern) => {
    const block = css.match(pattern)?.[1] ?? "";
    css = css.replace(block, "");
    return block;
  });
  const colorsOf = (block) =>
    Object.fromEntries(
      [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,8})\b/gi)].map(([, name, hex]) => [name, hex]),
    );
  const elsewhere = css.match(/#[0-9a-f]{3,8}\b(?=[^{}]*[;}])|\b(rgb|hsl)a?\(/i);
  if (elsewhere) problems.push(`site.css: color "${elsewhere[0]}" written outside :root`);
  const oneLine = (block) => block.replace(/\s+/g, " ").trim();
  if (!bySystem || oneLine(bySystem) !== oneLine(forced)) {
    problems.push("site.css: the two blocks of the dark theme are missing or different");
  }
  const themes = { light: colorsOf(light), dark: { ...colorsOf(light), ...colorsOf(forced) } };
  const measure = (theme, pairs) => {
    for (const [front, back, minimum] of pairs) {
      const [a, b] = [themes[theme][front], themes[theme][back]];
      if (!a || !b) {
        problems.push(`site.css: --${front} or --${back} is missing`);
        continue;
      }
      const ratio = contrastRatio(a, b);
      if (ratio < minimum) {
        problems.push(
          `${theme}: --${front} on --${back}: ${ratio.toFixed(2)}, at least ${minimum} expected`,
        );
      }
    }
  };
  measure("light", CONTRASTS);
  for (const theme of ["light", "dark"]) measure(theme, THEME_CONTRASTS);
  for (const [name] of THEME_CONTRASTS) {
    if (!(name in colorsOf(forced))) problems.push(`site.css: --${name} has no dark value`);
  }
  return problems;
}

/** Texts of the theme button: what the next click does. */
export const THEME_LABELS = {
  en: {
    dark: "Switch to dark theme",
    light: "Switch to light theme",
    system: "Use the system theme",
  },
  fr: {
    dark: "Passer au thème sombre",
    light: "Passer au thème clair",
    system: "Revenir au thème du système",
  },
};

/**
 * Theme: the script in the <head> of every page, before the styles and never as a module
 * (it would run too late), and one hidden button with its three texts.
 */
export function checkTheme(site) {
  const problems = [];
  for (const page of PAGES) {
    const document = parse(text(site, page));
    const loaded = document.querySelectorAll("head script, head link[rel='stylesheet']");
    const [first] = loaded;
    if (
      !/^\/assets\/js\/theme\.js(\?|$)/.test(first?.getAttribute("src") ?? "") ||
      ["type", "async", "defer"].some((name) => first.hasAttribute(name))
    ) {
      problems.push(`${page}: theme.js must come first in the <head>, as a plain script`);
    }
    const buttons = document.querySelectorAll("button.theme-toggle");
    if (buttons.length !== 1 || !buttons[0].hasAttribute("hidden")) {
      problems.push(`${page}: one theme button expected, hidden until the script runs`);
      continue;
    }
    const labels = THEME_LABELS[document.querySelector("html").getAttribute("lang")];
    for (const [next, label] of Object.entries(labels)) {
      if (buttons[0].getAttribute(`data-label-${next}`) !== label) {
        problems.push(`${page}: theme button, "${label}" expected`);
      }
    }
  }
  return problems;
}

/**
 * `prefers-reduced-motion: reduce` must stop everything: each animation, transition or
 * smooth scrolling is inside `@media (prefers-reduced-motion: no-preference)`, and no
 * script animates anything by itself.
 */
export function checkMotion(site) {
  const problems = [];
  for (const path of byExtension(site, ".css")) {
    const css = text(site, path).replace(/\/\*[\s\S]*?\*\//g, "");
    const blocks = [];
    for (const [, content, end] of css.matchAll(/([^{};]*)([{};])/g)) {
      if (end === "{") {
        blocks.push(content.trim());
        continue;
      }
      const property = content.match(
        /^\s*((?:-webkit-)?(?:animation|transition|view-transition|scroll-behavior|offset)[\w-]*)\s*:/i,
      );
      const allowed = blocks.some((block) =>
        /^@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)$/i.test(block),
      );
      if (property && !allowed) {
        problems.push(`${path}: "${property[1]}" of "${blocks.at(-1)}" ignores reduced motion`);
      }
      if (end === "}") blocks.pop();
    }
  }
  // Lights of the bands: once, five seconds at most (WCAG 2.2.2, no pause button needed).
  const css = text(site, "assets/css/site.css");
  const glides = [...css.matchAll(/animation:\s*glide-\w+ ([\d.]+)s([^;]*);/g)];
  if (
    glides.length !== 2 ||
    glides.some(([, time, rest]) => time > 5 || /infinite|\d/.test(rest))
  ) {
    problems.push("site.css: the lights of the bands must move once, for 5 s at most");
  }
  if (/infinite/.test(css)) problems.push("site.css: an endless animation");
  for (const path of byExtension(site, ".js").filter((p) => p.startsWith("assets/"))) {
    const js = text(site, path);
    // toc.js watches what is on the screen, to mark a link: it must not animate either.
    const moves =
      path === "assets/js/toc.js"
        ? /requestAnimationFrame|setInterval|\.animate\s*\(|scrollTo|scrollIntoView/.test(js)
        : /requestAnimationFrame|setInterval|\.animate\s*\(|IntersectionObserver/.test(js);
    if (moves && !js.includes("(prefers-reduced-motion: reduce)")) {
      problems.push(`${path}: animates without reading prefers-reduced-motion`);
    }
  }
  return problems;
}

/** Hidden in the pages: only what is useless without its script. */
const HIDDEN_ELEMENTS = [
  ".theme-toggle",
  ".demo-controls",
  ".demo-position",
  ".system > .badge",
  ".more-files",
];

/** Rules that hide something: a state set by a script, the drawing, or a smaller screen. */
const HIDING_RULES = [
  /^\.reveal:not\(\.is-revealed\)$/, // set by reveal.js
  /^(:root\[data-script\] )?\.theme-toggle(\[hidden\]| svg)$/,
  /^\.badge\[hidden\]$/,
  /^\.get-more summary::-webkit-details-marker$/, // replaced by the drawn arrow
  /^\.demo-/, // drawing of the application, hidden from screen readers, checked by checkDemo
  /^\[data-mode="\w+"\] \.demo-/,
];

/**
 * Without script, everything can be read: no element hidden in a page, no class that waits for
 * a script, and no rule of site.css that hides anything else than the lists above.
 */
export function checkWithoutScript(site) {
  const problems = [];
  for (const page of PAGES) {
    const document = parse(text(site, page));
    const allowed = new Set(HIDDEN_ELEMENTS.flatMap((s) => document.querySelectorAll(s)));
    for (const element of document.querySelectorAll("[hidden]")) {
      if (!allowed.has(element)) problems.push(`${page}: <${element.rawTagName}> is hidden`);
    }
    if (document.querySelector(".reveal, .is-revealed, .is-mine")) {
      problems.push(`${page}: a class that only a script may set`);
    }
    if (document.querySelector("noscript")) problems.push(`${page}: <noscript> is not needed`);
  }
  const css = text(site, "assets/css/site.css").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selectors, block] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (!/display:\s*none|visibility:\s*(hidden|collapse)|opacity:\s*0(\.0+)?\s*;/.test(block))
      continue;
    for (const selector of selectors.split(",").map((part) => part.trim())) {
      if (selector === "from") continue; // start of an animation, which ends visible
      if (!HIDING_RULES.some((rule) => rule.test(selector))) {
        problems.push(`site.css: "${selector}" is hidden, with or without script`);
      }
    }
  }
  return problems;
}

/** Files copied or converted from the Celvrite repository: as listed in SOURCES.md. */
export function checkSources(site) {
  const problems = [];
  const listed = new Map(
    [
      ...text(site, "../SOURCES.md").matchAll(
        /^\| `((?:brand|screenshots)\/[^`]+)` .*`([0-9a-f]{64})`/gm,
      ),
    ].map(([, path, hash]) => [`assets/${path}`, hash]),
  );
  const copied = [...site.keys()].filter((path) => /^assets\/(brand|screenshots)\//.test(path));
  for (const path of copied) {
    if (!listed.has(path)) problems.push(`${path}: not listed in SOURCES.md`);
    else if (listed.get(path) !== sha256(site.get(path))) {
      problems.push(`${path}: different from SOURCES.md`);
    }
  }
  for (const path of listed.keys()) {
    if (!site.has(path)) problems.push(`${path}: listed in SOURCES.md but missing`);
  }
  return problems;
}

/**
 * Demonstration: hidden from screen readers, nothing in it can be reached with the
 * keyboard, real buttons hidden until the script runs, the same note in both modes, and a final
 * state that is the preview of the PMD file, the same document as its body.
 */
export function checkDemo(site) {
  const problems = [];
  const clean = (element) => element.text.replace(/\s+/g, " ").trim();
  for (const page of ["index.html", "fr/index.html"]) {
    const demo = parse(text(site, page), { comment: false }).getElementById("demo");
    const view = demo?.querySelector(".demo-window");
    if (!view) {
      problems.push(`${page}: the demonstration is missing`);
      continue;
    }
    if (view.getAttribute("aria-hidden") !== "true") problems.push(`${page}: not aria-hidden`);
    if (view.querySelector("a, button, input, select, textarea, [tabindex]")) {
      problems.push(`${page}: a control inside the hidden window`);
    }
    if (!clean(demo.querySelector(".demo-foot p") ?? demo.querySelector("h2"))) {
      problems.push(`${page}: the demonstration has no description`);
    }
    if (view.getAttribute("data-mode") !== "preview" || !view.classList.contains("is-edited")) {
      problems.push(`${page}: without script, the final state must be the preview, changed`);
    }
    const controls = demo.querySelector(".demo-controls");
    if (!controls?.hasAttribute("hidden")) {
      problems.push(`${page}: the controls must be hidden until the script runs`);
    }
    const buttons = controls?.querySelectorAll("button[type='button']") ?? [];
    if (buttons.length !== 3 || buttons.some((button) => !clean(button))) {
      problems.push(`${page}: three named buttons expected`);
    }
    const source = view
      .querySelectorAll(".demo-source > div")
      .map(clean)
      .filter(Boolean)
      .map((line) => line.replace(/^(# |- \[[ x]\] |> )/, "").replaceAll("**", ""));
    const rich = view.querySelectorAll(".demo-rich [data-text]").map(clean);
    if (source.length !== 5 || source.join("\n") !== rich.join("\n")) {
      problems.push(`${page}: the two modes do not show the same document`);
    }
    for (const hour of view.querySelectorAll(".demo-hour")) {
      if (hour.text !== hour.getAttribute("data-after")) problems.push(`${page}: former hour`);
    }
    const body = view.querySelectorAll(".demo-body > div").map(clean);
    const written = body.filter(Boolean).map((l) => l.replace(/^(# |- )/, "").replaceAll("**", ""));
    const preview = view.querySelectorAll(".demo-page [data-line]").map(clean);
    if (written.length !== 4 || written.join("\n") !== preview.join("\n")) {
      problems.push(`${page}: the preview and the body are not the same PMD file`);
    }
    const { words, characters } = countText(body.join("\n"));
    const counts = clean(view.querySelector(".demo-counts")).match(/\d+/g)?.map(Number);
    if (counts?.[0] !== words || counts?.[1] !== characters) {
      problems.push(`${page}: status bar, ${words} words and ${characters} characters expected`);
    }
  }
  return problems;
}

/** Width and height written in a lossless WebP file (VP8L), null for any other file. */
function losslessWebpSize(file) {
  if (file.toString("latin1", 8, 16) !== "WEBPVP8L" || file[20] !== 0x2f) return null;
  const bits = file.readUInt32LE(21);
  return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
}

/**
 * Screenshots: every file shown in each language, never twice on a page, lossless, with its
 * real size (no shift while loading), a description, a caption and a link to the file itself.
 */
export function checkScreenshots(site) {
  const problems = [];
  const files = [...site.keys()].filter((path) => path.startsWith("assets/screenshots/"));
  for (const path of files) {
    if (!losslessWebpSize(site.get(path))) problems.push(`${path}: not a lossless WebP file`);
  }
  for (const language of ["en", "fr"]) {
    const seen = new Set();
    for (const pair of PAIRS) {
      const page = pair[language];
      const document = parse(text(site, page));
      const here = document
        .querySelectorAll("img[src^='/assets/screenshots/']")
        .map((image) => image.getAttribute("src").slice(1));
      if (new Set(here).size !== here.length) problems.push(`${page}: a screenshot shown twice`);
      for (const src of here) seen.add(src);
      const figures = document.querySelectorAll("figure.screenshot");
      if (figures.length !== here.length) {
        problems.push(`${page}: a screenshot outside a figure, or a figure without one`);
      }
      for (const figure of figures) checkScreenshot(site, page, figure, problems);
    }
    for (const path of files) {
      if (!seen.has(path)) problems.push(`${path}: not shown (${language})`);
    }
  }
  return problems;
}

function checkScreenshot(site, page, figure, problems) {
  const image = figure.querySelector("a > img");
  if (!image) {
    problems.push(`${page}: a screenshot without an image in a link`);
    return;
  }
  const src = image.getAttribute("src");
  const size = site.has(src.slice(1)) && losslessWebpSize(site.get(src.slice(1)));
  if (
    !size ||
    image.getAttribute("width") !== String(size.width) ||
    image.getAttribute("height") !== String(size.height)
  ) {
    problems.push(`${page}: ${src}: width or height is not the size of the file`);
  }
  if (image.getAttribute("loading") !== "lazy") problems.push(`${page}: ${src}: not lazy`);
  if (!image.getAttribute("alt")?.trim()) problems.push(`${page}: ${src}: no description`);
  if (!figure.querySelector("figcaption")?.text.trim()) {
    problems.push(`${page}: ${src}: no caption`);
  }
  if (figure.querySelector("a").getAttribute("href") !== src) {
    problems.push(`${page}: ${src}: the link does not open this file`);
  }
}

/** Sharing images: right size, made from the current headline and logo. */
export function checkOgImages(site) {
  const problems = [];
  const lock = JSON.parse(text(site, "../scripts/og-images.lock.json"));
  for (const [language, page] of Object.entries(OG_PAGES)) {
    const path = `assets/og/og-${language}.png`;
    const png = site.get(path);
    if (!png) {
      problems.push(`${path}: missing, run "pnpm og"`);
      continue;
    }
    if (
      png.readUInt32BE(16) !== OG_SIZE.width ||
      png.readUInt32BE(20) !== OG_SIZE.height ||
      lock[path]?.image !== sha256(png)
    ) {
      problems.push(`${path}: not the image written by "pnpm og"`);
    }
    if (lock[path]?.source !== sha256(composeOgSvg(text(site, page), (file) => site.get(file)))) {
      problems.push(`${path}: the headline, the logo or the layout has changed, run "pnpm og"`);
    }
  }
  return problems;
}

/** Files of every release of Celvrite since 0.5.0, whose names never change. */
export const DOWNLOADS = {
  windows: [
    "Celvrite-windows-x64-setup.exe",
    "Celvrite-windows-x64-en-US.msi",
    "Celvrite-windows-x64-fr-FR.msi",
  ],
  linux: ["Celvrite-linux-amd64.deb", "Celvrite-linux-x86_64.rpm", "Celvrite-linux-amd64.AppImage"],
  macos: ["Celvrite-macos-universal.dmg"],
};
const LATEST = "https://github.com/EsyrisX/Celvrite/releases/latest";

/**
 * Download page: always the latest release, no version number (nothing to change when a
 * version comes out), the advised file of each system on its button, the others in a menu that
 * works without script, and the right word in the Windows command.
 */
export function checkDownload(site) {
  const problems = [];
  const direct = Object.values(DOWNLOADS)
    .flat()
    .map((name) => `${LATEST}/download/${name}`);
  for (const [page, failure] of [
    ["download/index.html", "'FAILED'"],
    ["fr/telechargement/index.html", "'ÉCHEC'"],
  ]) {
    const html = text(site, page);
    // The only number allowed: since when Celvrite updates itself, which never changes.
    const version = html
      .replace(/\b(Since|Depuis\s+la)\s+0\.5\.1,/, "")
      .match(/\b\d+\.\d+\.\d+\b|\bv\d+\.\d+/);
    if (version) problems.push(`${page}: "${version[0]}" depends on a version`);
    const document = parse(html);
    if (document.querySelector("a.download")?.getAttribute("href") !== LATEST) {
      problems.push(`${page}: the button does not open the latest release`);
    }
    const releases = [...html.matchAll(/"([^"]*\/releases\b[^"]*)"/g)].map(([, link]) => link);
    if (releases.join() !== [LATEST, ...direct].join()) {
      problems.push(`${page}: the latest release, then each of the 7 files once, expected`);
    }
    const systems = document.querySelectorAll(".system");
    if (systems.map((e) => e.getAttribute("data-system")).join() !== "windows,linux,macos") {
      problems.push(`${page}: three systems expected`);
    }
    for (const card of systems) {
      const system = card.getAttribute("data-system");
      const [advised, ...others] = DOWNLOADS[system] ?? [];
      if (card.querySelectorAll(".badge[hidden]").length !== 1) {
        problems.push(`${page}: ${system} is marked without script`);
      }
      const main = card.querySelector(".get > a.get-main");
      if (main?.getAttribute("href") !== `${LATEST}/download/${advised}`) {
        problems.push(`${page}: the button of ${system} does not download the advised file`);
      }
      if (card.querySelector(".name code")?.text !== advised) {
        problems.push(`${page}: the name shown for ${system} is not the one of the file`);
      }
      const links = card.querySelectorAll(".get-menu a");
      if (links.length !== others.length) problems.push(`${page}: menu of ${system} incomplete`);
      for (const link of links) {
        const name = link.querySelector("code")?.text;
        if (link.getAttribute("href") !== `${LATEST}/download/${name}`) {
          problems.push(`${page}: "${name}" is not the name of the file of its link`);
        }
      }
      if (others.length === 0) continue;
      const menu = card.querySelector(".get > details.get-more");
      if (!menu || menu.hasAttribute("open") || !menu.querySelector(".get-menu")) {
        problems.push(`${page}: the menu of ${system} must be a closed <details>`);
      }
      if (!menu?.querySelector("summary")?.getAttribute("aria-label")) {
        problems.push(`${page}: the arrow of ${system} has no name`);
      }
    }
    if (!document.querySelectorAll("pre").some((e) => e.text.includes(failure))) {
      problems.push(`${page}: the Windows command must display ${failure}`);
    }
  }
  return problems;
}

/**
 * Home page: without script, the button opens the download page of the same language. The
 * files that platform.js puts instead are the advised ones, each with its label.
 */
export function checkHomeDownload(site) {
  const problems = [];
  for (const [page, address] of [
    ["index.html", "/download/"],
    ["fr/index.html", "/fr/telechargement/"],
  ]) {
    const document = parse(text(site, page));
    const button = document.querySelector("a#download.download");
    if (button?.getAttribute("href") !== address) {
      problems.push(`${page}: without script, the button must open ${address}`);
    }
    for (const [system, [advised]] of Object.entries(DOWNLOADS)) {
      if (button?.getAttribute(`data-href-${system}`) !== `${LATEST}/download/${advised}`) {
        problems.push(`${page}: wrong file for ${system}`);
      }
      if (!button?.getAttribute(`data-label-${system}`)) {
        problems.push(`${page}: no label for ${system}`);
      }
    }
    if (document.querySelector("a.more-files[hidden]")?.getAttribute("href") !== address) {
      problems.push(`${page}: the link to the other files must open ${address}`);
    }
    if ((text(site, page).match(/\/releases\b/g) ?? []).length !== 3) {
      problems.push(`${page}: a link to a release besides the three files`);
    }
  }
  return problems;
}

/** Since 0.5.0, the PDF export works on the three systems, without the print window. */
export function checkPdfExport(site) {
  const problems = [];
  const outdated =
    /on Windows only|through the print dialog|sous Windows seulement|par la boîte d'impression/i;
  for (const page of PAGES) {
    const found = text(site, page).replace(/\s+/g, " ").match(outdated);
    if (found) problems.push(`${page}: "${found[0]}" was true before 0.5.0`);
  }
  return problems;
}

/** Since 0.5.1, Celvrite looks for updates, with the consent of the user: no page denies it. */
export function checkUpdateCheck(site) {
  const problems = [];
  const outdated =
    /no update check|sends nothing(?! without)|no feature of Celvrite connects|aucune recherche de mise à jour|n'envoie rien(?! sans)|aucune fonction de Celvrite ne se connecte|does not check for updates by itself|ne recherche pas les mises à jour lui-même/i;
  for (const page of PAGES) {
    const found = text(site, page).replace(/\s+/g, " ").match(outdated);
    if (found) problems.push(`${page}: "${found[0]}" was true before 0.5.1`);
  }
  return problems;
}

/**
 * Documentation: the table of contents lists every section, in order, with the name of its
 * title; eleven sections, and the fifteen shortcuts of the README of Celvrite.
 */
export function checkDocs(site) {
  const problems = [];
  const name = (element) => element.text.replace(/\s+/g, " ").trim();
  for (const page of ["docs/index.html", "fr/documentation/index.html"]) {
    const document = parse(text(site, page));
    const listed = document
      .querySelectorAll(".toc a")
      .map((link) => `${link.getAttribute("href")} ${name(link)}`);
    const sections = document
      .querySelectorAll(".topic h2")
      .map((title) => `#${title.id} ${name(title)}`);
    if (sections.length !== 11) problems.push(`${page}: ${sections.length} sections instead of 11`);
    if (listed.join() !== sections.join()) {
      problems.push(`${page}: the table of contents does not match the sections`);
    }
    if (!document.querySelector(".toc details > summary")) {
      problems.push(`${page}: the table of contents cannot be folded`);
    }
    const shortcuts = document.querySelectorAll(".shortcuts tbody tr").length;
    if (shortcuts !== 15) problems.push(`${page}: ${shortcuts} shortcuts instead of 15`);
  }
  return problems;
}

/**
 * Tables: on a phone, the columns become lines and each value shows its `data-label`. It must
 * be the heading of its column. With two columns, the only value needs no label.
 */
export function checkTables(site) {
  const problems = [];
  const name = (element) => element.text.replace(/\s+/g, " ").trim();
  for (const page of PAGES) {
    for (const table of parse(text(site, page)).querySelectorAll("table")) {
      const headings = table.querySelectorAll("thead th").map(name);
      for (const row of table.querySelectorAll("tbody tr")) {
        const title = name(row.querySelector("th") ?? row);
        const cells = row.querySelectorAll("td");
        if (cells.length !== headings.length - 1) {
          problems.push(`${page}: "${title}": ${cells.length} values for ${headings.length - 1}`);
        }
        if (headings.length <= 2) continue;
        cells.forEach((cell, i) => {
          const label = cell.getAttribute("data-label");
          if (label !== headings[i + 1]) {
            problems.push(`${page}: "${title}": label "${label}" under "${headings[i + 1]}"`);
          }
        });
      }
    }
  }
  return problems;
}

/** What's new: the versions from the latest to the first, and only the first one marked. */
export function checkReleases(site) {
  const problems = [];
  for (const page of ["whats-new/index.html", "fr/nouveautes/index.html"]) {
    const releases = parse(text(site, page)).querySelectorAll(".timeline > .release");
    const names = releases.map((release) => release.querySelector("h2").text.trim());
    const sorted = names.toSorted((a, b) => b.localeCompare(a, "en", { numeric: true }));
    if (names.length === 0 || names.join() !== sorted.join()) {
      problems.push(`${page}: versions missing or out of order`);
    }
    releases.forEach((release, i) => {
      const marked = release.classList.contains("is-latest") && release.querySelector(".badge");
      if (Boolean(marked) !== (i === 0)) problems.push(`${page}: ${names[i]}: wrong mark`);
      const notes = release.querySelector("a").getAttribute("href");
      if (!notes.endsWith(`/releases/tag/v${names[i]}`)) {
        problems.push(`${page}: ${names[i]}: link to the notes of another version`);
      }
    });
  }
  return problems;
}

/** Same menu on every page of a language, and the current page marked in it. */
export function checkMenu(site) {
  const problems = [];
  for (const language of ["en", "fr"]) {
    const menus = PAIRS.map((pair) => {
      const page = pair[language];
      const links = parse(text(site, page)).querySelectorAll(".site-nav a");
      const marked = links.filter((link) => link.hasAttribute("aria-current"));
      const inMenu = links.some((link) => link.getAttribute("href") === addressOf(page));
      const expected = inMenu ? [addressOf(page)] : [];
      if (marked.map((link) => link.getAttribute("href")).join() !== expected.join()) {
        problems.push(`${page}: the current page is not the one marked in the menu`);
      }
      const menu = links.map((link) => `${link.getAttribute("href")} ${link.text.trim()}`);
      return { page, menu: menu.join(", ") };
    });
    for (const { page, menu } of menus) {
      if (!menu || menu !== menus[0].menu) problems.push(`${page}: menu different`);
    }
    for (const pair of PAIRS.slice(1)) {
      if (!menus[0].menu.includes(`${addressOf(pair[language])} `)) {
        problems.push(`${pair[language]}: not in the menu`);
      }
    }
  }
  return problems;
}

/** What may be published, folder by folder: anything else in site/ is a mistake. */
const PUBLISHED = [
  /^assets\/css\/[\w-]+\.css$/,
  /^assets\/js\/[\w-]+\.js$/,
  /^assets\/brand\/[\w-]+\.(svg|ico)$/,
  /^assets\/(icons|art)\/[\w-]+\.svg$/,
  /^assets\/screenshots\/[\w-]+\.webp$/,
  /^assets\/og\/[\w-]+\.png$/,
];

/** site/ holds the pages and their files, nothing else. */
export function checkPublished(site) {
  return [...site.keys()]
    .filter((path) => !path.startsWith("../") && !PAGES.includes(path))
    .filter((path) => !PUBLISHED.some((pattern) => pattern.test(path)))
    .map((path) => `site/${path}: not a file to publish`);
}

/**
 * Workflows: actions pinned by commit, minimal permissions, and a publication that sends
 * site/ only, from `main` only, after the checks.
 */
export function checkWorkflows(site) {
  const problems = [];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const folder = "../.github/workflows/";
  for (const path of [...site.keys()].filter((p) => p.startsWith(folder))) {
    const name = path.slice(folder.length);
    const workflow = parseYaml(text(site, path));
    const publishes = name === "publish.yml";
    if (!same(workflow.permissions, publishes ? {} : { contents: "read" })) {
      problems.push(`${name}: default permissions too wide`);
    }
    for (const [id, job] of Object.entries(workflow.jobs)) {
      const deploys = publishes && id === "deploy";
      const allowed = deploys ? { pages: "write", "id-token": "write" } : { contents: "read" };
      if (job.permissions ? !same(job.permissions, allowed) : publishes) {
        problems.push(`${name}: permissions of the job "${id}"`);
      }
      for (const { uses } of [job, ...(job.steps ?? [])]) {
        if (uses && !uses.startsWith("./") && !/@[0-9a-f]{40}$/.test(uses)) {
          problems.push(`${name}: ${uses} is not pinned by commit`);
        }
        if (!deploys && uses?.startsWith("actions/deploy-pages@")) {
          problems.push(`${name}: publishes from the job "${id}"`);
        }
      }
    }
  }
  const path = `${folder}publish.yml`;
  if (!site.has(path)) return [...problems, "publish.yml: missing"];
  const { on, jobs } = parseYaml(text(site, path));
  if (!same(on, { push: { branches: ["main"] }, workflow_dispatch: null })) {
    problems.push("publish.yml: must start on main only, or by hand");
  }
  if (jobs.check?.if !== "github.ref == 'refs/heads/main'") {
    problems.push("publish.yml: a manual run outside main is not refused");
  }
  if (
    jobs.check?.uses !== "./.github/workflows/check.yml" ||
    jobs.package?.needs !== "check" ||
    jobs.deploy?.needs !== "package"
  ) {
    problems.push("publish.yml: must check, then package, then deploy");
  }
  if (jobs.deploy?.environment?.name !== "github-pages") {
    problems.push("publish.yml: must use the github-pages environment");
  }
  const upload = jobs.package?.steps?.find((step) =>
    step.uses?.startsWith("actions/upload-pages-artifact@"),
  );
  if (!same(upload?.with, { path: "site" })) problems.push("publish.yml: must send site/ only");
  return problems;
}

export const CHECKS = {
  "safe publication": checkWorkflows,
  "only the site is published": checkPublished,
  "internal links": checkLinks,
  "styles and scripts with their fingerprint": checkFingerprints,
  "no outside resource, security policy": checkResources,
  "English and French equivalent": checkLanguages,
  "same menu everywhere": checkMenu,
  "download page without version": checkDownload,
  "home button to the right file": checkHomeDownload,
  "PDF export on the three systems": checkPdfExport,
  "update check not denied": checkUpdateCheck,
  "documentation complete": checkDocs,
  "versions in order": checkReleases,
  "tables labelled for phones": checkTables,
  "colors and contrast": checkColors,
  "theme on every page": checkTheme,
  "motion stopped on request": checkMotion,
  "everything visible without script": checkWithoutScript,
  "copied and converted files as listed": checkSources,
  "demonstration complete": checkDemo,
  "screenshots complete": checkScreenshots,
  "sharing images up to date": checkOgImages,
};
