/**
 * Sharing images (Open Graph), one per language: `pnpm og`.
 *
 * Reads the headline in the <h1> of each page and the untouched files of site/assets/brand/,
 * then writes site/assets/og/og-<language>.png (1200 x 630) and scripts/og-images.lock.json.
 * `pnpm check:site` uses that file to refuse images that no longer match the page or
 * the logo. The font (Inter, SIL OFL 1.1) comes from a development dependency: the
 * result does not depend on the fonts of the computer, and visitors never load it.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "node-html-parser";

export const OG_PAGES = { en: "index.html", fr: "fr/index.html" };
export const OG_SIZE = { width: 1200, height: 630 };

const FONT = "../node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf";
const LOCK = "../scripts/og-images.lock.json";

export const sha256 = (data) => createHash("sha256").update(data).digest("hex");

const escapeXml = (text) =>
  text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

/**
 * The image as SVG.
 * @param {string} html page of the language
 * @param {(path: string) => Buffer} read reads a file of site/
 */
export function composeOgSvg(html, read) {
  const headline = parse(html).querySelector("h1")?.text.trim();
  if (!headline) throw new Error("no <h1> in the page");
  // "One Markdown file, two ways to write it." : one line per part.
  const lines = headline.split(/(?<=,) /);
  const image = (path) => `data:image/svg+xml;base64,${read(path).toString("base64")}`;
  const { width, height } = OG_SIZE;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="#0C1930"/>
<image href="${image("assets/brand/icon.svg")}" x="850" y="45" width="540" height="540"/>
<image href="${image("assets/brand/logo-dark.svg")}" x="68" y="70" width="354.4" height="112"/>
<g font-family="Inter" font-weight="700" font-size="66" letter-spacing="-2" fill="#FFFFFF">
${lines.map((line, i) => `<text x="80" y="${430 + i * 82}">${escapeXml(line)}</text>`).join("\n")}
</g>
</svg>`;
}

async function main() {
  const { Resvg } = await import("@resvg/resvg-js");
  const root = new URL("../site/", import.meta.url);
  const path = (file) => fileURLToPath(new URL(file, root));
  const read = (file) => readFileSync(path(file));
  mkdirSync(path("assets/og"), { recursive: true });
  const lock = {};
  for (const [language, page] of Object.entries(OG_PAGES)) {
    const svg = composeOgSvg(read(page).toString("utf8"), read);
    const png = new Resvg(svg, {
      font: { fontFiles: [path(FONT)], loadSystemFonts: false, defaultFontFamily: "Inter" },
    })
      .render()
      .asPng();
    const file = `assets/og/og-${language}.png`;
    writeFileSync(path(file), png);
    lock[file] = { source: sha256(svg), image: sha256(png) };
    console.log(`${file}: ${png.length} bytes`);
  }
  writeFileSync(path(LOCK), `${JSON.stringify(lock, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
