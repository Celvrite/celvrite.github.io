import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** Files outside site/ that the checks need: never published. */
const BESIDE = ["SOURCES.md", "scripts/og-images.lock.json"];
const WORKFLOWS = ".github/workflows";

/**
 * All the published files: Map (path from site/, with "/" -> Buffer). The files of BESIDE
 * and the workflows are there too, under a path that starts with "../".
 */
export function readSite(root = fileURLToPath(new URL("../..", import.meta.url))) {
  const site = new Map();
  const walk = (folder) => {
    for (const entry of readdirSync(join(root, "site", folder), { withFileTypes: true })) {
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(path);
      else site.set(path, entry.isFile() ? readFileSync(join(root, "site", path)) : Buffer.of());
    }
  };
  walk("");
  const workflows = readdirSync(join(root, WORKFLOWS)).map((name) => `${WORKFLOWS}/${name}`);
  for (const path of [...BESIDE, ...workflows]) {
    site.set(`../${path}`, readFileSync(join(root, path)));
  }
  return site;
}
