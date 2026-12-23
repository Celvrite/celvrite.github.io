/** Each check must find a fault introduced on purpose in a copy of the site. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKS, contrastRatio } from "../scripts/lib/checks.mjs";
import { readSite } from "../scripts/lib/site.mjs";

const site = readSite();

function edited(path, from, to) {
  const before = site.get(path).toString("utf8");
  assert.ok(before.includes(from), `"${from}" not found in ${path}`);
  return new Map(site).set(path, Buffer.from(before.replace(from, to)));
}

function without(path) {
  const copy = new Map(site);
  assert.ok(copy.delete(path));
  return copy;
}

const LOGO = 'src="/assets/brand/logo-dark.svg"';
const CSS = "assets/css/site.css";

const FAULTS = [
  ["internal links", "missing file", () => without("assets/js/site.js")],
  ["internal links", "missing anchor", () => edited("index.html", 'id="content"', 'id="other"')],
  ["internal links", "relative address", () => edited("404.html", LOGO, 'src="assets/x.svg"')],
  ["internal links", "http", () => edited("index.html", 'href="https://github', 'href="http://g')],
  [
    "no outside resource, security policy",
    "outside image",
    () => edited("index.html", LOGO, 'src="https://example.com/logo.svg"'),
  ],
  [
    "no outside resource, security policy",
    "weaker policy",
    () => edited("fr/index.html", "script-src 'self'", "script-src 'self' 'unsafe-inline'"),
  ],
  [
    "no outside resource, security policy",
    "inline script",
    () => edited("404.html", "</body>", "<script>1</script></body>"),
  ],
  [
    "no outside resource, security policy",
    "outside font",
    () => edited(CSS, "display: flex;", "background: url(https://example.com/f.woff2);"),
  ],
  [
    "no outside resource, security policy",
    "request from a script",
    () => edited("assets/js/site.js", "if (label)", 'fetch("/x"); if (label)'),
  ],
  [
    "English and French equivalent",
    "element missing in French",
    () => edited("fr/index.html", "<li>by EsyrisX</li>", ""),
  ],
  [
    "English and French equivalent",
    "wrong language",
    () => edited("fr/index.html", '<html lang="fr">', '<html lang="en">'),
  ],
  ["colors and contrast", "low contrast", () => edited(CSS, "--mist: #c3cde0", "--mist: #3044ef")],
  [
    "colors and contrast",
    "color outside :root",
    () => edited(CSS, "color: var(--white);", "color: #abcdef;"),
  ],
  [
    "copied and converted files as listed",
    "logo modified",
    () => edited("assets/brand/logo.svg", "#3044EF", "#3044EE"),
  ],
  [
    "copied and converted files as listed",
    "file not listed",
    () => new Map(site).set("assets/brand/new.svg", Buffer.from("<svg/>")),
  ],
  [
    "copied and converted files as listed",
    "screenshot replaced",
    () => new Map(site).set("assets/screenshots/dark-source.webp", Buffer.from("other")),
  ],
  [
    "sharing images up to date",
    "headline changed",
    () => edited("fr/index.html", ">Un fichier Markdown, deux", ">Un fichier Markdown, trois"),
  ],
];

for (const [name, fault, make] of FAULTS) {
  test(`${name}: finds "${fault}"`, () => {
    assert.deepEqual(CHECKS[name](site), [], "the site itself must be correct");
    assert.notEqual(CHECKS[name](make()).length, 0);
  });
}

test("contrast ratio: known values", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#3044ef", "#0c1930").toFixed(2), "2.67");
});
