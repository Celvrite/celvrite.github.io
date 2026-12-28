/**
 * `pnpm stamp`: writes the fingerprint of each style and script in the pages and scripts that
 * ask for it. To run after any change to site/assets/css/ or site/assets/js/; the result is
 * committed. Nothing is computed when the site is published.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { stampedFiles } from "./lib/fingerprints.mjs";
import { readSite } from "./lib/site.mjs";

const site = readSite();
let changed = 0;
for (const [path, text] of stampedFiles(site)) {
  if (site.get(path).toString("utf8") === text) continue;
  writeFileSync(fileURLToPath(new URL(`../site/${path}`, import.meta.url)), text);
  console.log(`site/${path}: fingerprints updated`);
  changed += 1;
}
if (changed === 0) console.log("Fingerprints already up to date.");
