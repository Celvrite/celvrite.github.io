/**
 * Serves the site/ folder locally, like GitHub Pages does: `pnpm preview`, or
 * `node scripts/preview.mjs [port]` (no dependency to install).
 * Only for this computer (127.0.0.1).
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../site/", import.meta.url));
const port = Number(process.argv[2] ?? 8080);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function find(pathname) {
  const file = join(root, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
  if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) return null;
  return statSync(file, { throwIfNoEntry: false })?.isFile() ? file : null;
}

createServer((request, response) => {
  let file = null;
  try {
    file = find(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
  } catch {
    // Malformed address: treated as missing.
  }
  const served = file ?? join(root, "404.html");
  response.writeHead(file ? 200 : 404, {
    "Content-Type": TYPES[extname(served)] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  createReadStream(served).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`http://localhost:${port}/  and  http://localhost:${port}/fr/  (Ctrl+C to stop)`);
});
