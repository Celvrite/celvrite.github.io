import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { DOWNLOADS } from "../scripts/lib/checks.mjs";
import { readSite } from "../scripts/lib/site.mjs";
import { closeMenus, detectSystem, pointToFile } from "../site/assets/js/platform.js";

const CASES = [
  ["Windows (Firefox)", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }, "windows"],
  ["Windows (client hints)", { userAgentData: { platform: "Windows", mobile: false } }, "windows"],
  ["Linux", { userAgent: "Mozilla/5.0 (X11; Linux x86_64)" }, "linux"],
  ["Mac", { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" }, "macos"],
  [
    "iPad announced as a Mac",
    { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", maxTouchPoints: 5 },
    null,
  ],
  ["iPhone", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, null],
  ["Android phone", { userAgent: "Mozilla/5.0 (Linux; Android 15) Mobile" }, null],
  ["Android tablet", { userAgent: "Mozilla/5.0 (Linux; Android 15)" }, null],
  ["ChromeOS", { userAgent: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)" }, null],
  ["unknown", {}, null],
];

for (const [name, navigator, expected] of CASES) {
  test(`${name}: ${expected ?? "general label"}`, () => {
    assert.equal(detectSystem(navigator), expected);
  });
}

const site = readSite();
const open = (page) => parseHTML(site.get(page).toString("utf8"));

for (const [page, address, label] of [
  ["index.html", "/download/", "Download"],
  ["fr/index.html", "/fr/telechargement/", "Télécharger"],
]) {
  for (const [name, navigator, system] of CASES) {
    test(`${page}, ${name}: ${system ? DOWNLOADS[system][0] : "download page"}`, () => {
      const { document } = open(page);
      pointToFile(document, navigator);
      const button = document.getElementById("download");
      const file = `https://github.com/EsyrisX/Celvrite/releases/latest/download/${DOWNLOADS[system]?.[0]}`;
      assert.equal(button.getAttribute("href"), system ? file : address);
      assert.equal(button.textContent.trim() === label, system === null);
      assert.equal(document.querySelector(".more-files").hasAttribute("hidden"), system === null);
    });
  }
}

test("download page: a click elsewhere closes the menu, a click inside does not", () => {
  const { document, Event } = open("download/index.html");
  closeMenus(document);
  const menu = document.querySelector(".get-more");
  const click = (element) => element.dispatchEvent(new Event("click", { bubbles: true }));
  menu.setAttribute("open", "");
  click(menu.querySelector("a"));
  assert.ok(menu.hasAttribute("open"));
  click(document.querySelector("h1"));
  assert.ok(!menu.hasAttribute("open"));
});

test("download page: Escape closes the menu, another key does not", () => {
  const { document, Event } = open("fr/telechargement/index.html");
  closeMenus(document);
  const menu = document.querySelector(".get-more");
  const press = (key) =>
    document.dispatchEvent(Object.assign(new Event("keydown", { bubbles: true }), { key }));
  menu.setAttribute("open", "");
  press("Tab");
  assert.ok(menu.hasAttribute("open"));
  press("Escape");
  assert.ok(!menu.hasAttribute("open"));
});
