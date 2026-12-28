/**
 * Fingerprint of the styles and scripts in their address: `/assets/css/site.css?v=1a2b3c4d`,
 * the first 8 characters of the SHA-256 of the file. GitHub Pages lets browsers keep a file
 * for 10 minutes: when its content changes, its address changes too, and so does the copy that
 * the browser uses. The files keep their names, and the server ignores what follows "?".
 *
 * A script also carries the fingerprints of the modules that it imports. They are computed
 * first: a change to a module changes the address of every script that leads to it.
 */
import { createHash } from "node:crypto";
import { posix } from "node:path";

/** `src` or `href` of a page that leads to a style or script of the site. */
const IN_PAGE = /(\b(?:src|href)=")(\/assets\/[^"?#]+\.(?:css|js))(\?[^"]*)?(?=")/g;
/** Address of a module: `import ... from "./x.js"`, `import "./x.js"`, `import("./x.js")`. */
const IN_SCRIPT = /(\b(?:from|import)\s*\(?\s*["'])(\.[^"'?#]+\.js)(\?[^"']*)?(?=["'])/g;

const isScript = (path) => path.startsWith("assets/") && path.endsWith(".js");

/**
 * The pages and scripts as they should be: Map (path -> text). `site` is the Map of
 * `readSite()`, left unchanged. An address that leads to no file is left as it is: the check
 * of links, or the one below, reports it.
 */
export function stampedFiles(site) {
  const scripts = new Map();
  const versions = new Map();

  const version = (path, from) => {
    if (from.includes(path)) throw new Error(`modules in a loop: ${[...from, path].join(" > ")}`);
    if (!versions.has(path)) {
      let content = site.get(path);
      if (isScript(path)) {
        content = stamp(content.toString("utf8"), IN_SCRIPT, path, [...from, path]);
        scripts.set(path, content);
      }
      versions.set(path, createHash("sha256").update(content).digest("hex").slice(0, 8));
    }
    return versions.get(path);
  };
  const stamp = (text, pattern, file, from) =>
    text.replace(pattern, (found, before, address) => {
      const path = posix.join(address.startsWith("/") ? "" : posix.dirname(file), address);
      const target = path.replace(/^\//, "");
      return site.has(target) ? `${before}${address}?v=${version(target, from)}` : found;
    });

  for (const path of site.keys()) if (isScript(path)) version(path, []);
  const pages = [...site.keys()]
    .filter((path) => path.endsWith(".html"))
    .map((path) => [path, stamp(site.get(path).toString("utf8"), IN_PAGE, path, [])]);
  return new Map([...scripts, ...pages]);
}

/** Every style and script asked for with the fingerprint of its current content. */
export function checkFingerprints(site) {
  const problems = [];
  let stamped;
  try {
    stamped = stampedFiles(site);
  } catch (error) {
    return [error.message];
  }
  for (const [path, expected] of stamped) {
    const pattern = path.endsWith(".html") ? IN_PAGE : IN_SCRIPT;
    const addresses = (text) => [...text.matchAll(pattern)].map((m) => m[2] + (m[3] ?? ""));
    const now = site.get(path).toString("utf8");
    const wanted = addresses(expected);
    addresses(now).forEach((address, i) => {
      if (address !== wanted[i]) {
        problems.push(`${path}: "${address}" instead of "${wanted[i]}", run "pnpm stamp"`);
      }
      // Any other address: another way of writing it would escape the pattern.
      if (!/\?v=[0-9a-f]{8}$/.test(wanted[i])) problems.push(`${path}: "${address}" is missing`);
    });
    const known = addresses(now).length;
    const all = path.endsWith(".html")
      ? now.match(/<script\b[^>]*\bsrc=|<link\b[^>]*\brel="(?:stylesheet|modulepreload)"/g)
      : now.match(/^\s*(?:import|export)\b[^;]*?["'][^"']+["']|\bimport\s*\(/gm);
    const count = (all ?? []).filter((found) => !/^\s*export (?!.*\bfrom\b)/s.test(found)).length;
    if (count !== known) problems.push(`${path}: a style or script without a fingerprint`);
  }
  return problems;
}
