/** `pnpm check:site`: runs the checks of scripts/lib/checks.mjs on the repository. */
import { CHECKS } from "./lib/checks.mjs";
import { readSite } from "./lib/site.mjs";

const site = readSite();
let failed = false;
for (const [name, check] of Object.entries(CHECKS)) {
  const problems = check(site);
  console.log(`${problems.length ? "FAILED" : "ok    "}  ${name}`);
  for (const problem of problems) console.log(`          ${problem}`);
  failed ||= problems.length > 0;
}
if (failed) process.exitCode = 1;
