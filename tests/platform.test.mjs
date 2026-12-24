import assert from "node:assert/strict";
import { test } from "node:test";
import { detectSystem } from "../site/assets/js/platform.js";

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
