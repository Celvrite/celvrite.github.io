import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const IGNORED = new Set([".git", "node_modules"]);

/** All the files of the repository: Map (path with "/" -> Buffer). */
export function readSite(root = fileURLToPath(new URL("../..", import.meta.url))) {
  const site = new Map();
  const walk = (folder) => {
    for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
      if (IGNORED.has(entry.name)) continue;
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) site.set(path, readFileSync(join(root, path)));
    }
  };
  walk("");
  return site;
}
