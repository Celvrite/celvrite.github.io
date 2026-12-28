/**
 * Screenshots of the site: `pnpm screenshots [path of a Celvrite clone]`.
 *
 * Reads the PNG files of the Celvrite repository at fixed commits (downloaded from
 * GitHub, or from the clone given), refuses a file whose SHA-256 is not the expected one,
 * converts it to lossless WebP and compares every decoded pixel with the original before
 * writing anything. Then writes the table of SOURCES.md, which `pnpm check:site`
 * compares with the files.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import sharp from "sharp";

const FOLDER = "assets/screenshots";
/** What to read, commit by commit: name of the file and SHA-256 of the PNG. */
const ORIGINALS = [
  {
    commit: "5ad5fbbb0f5209868fe7078ad02b86db87b23202", // v0.2.0
    files: {
      "light-formatted": "21aa9bd0ecd3356887ae8af13f1f494ddf0a137fa618d2e74a8647d39d65b21f",
      "light-source": "1b796b3666a8a3ca20ff87b00a5ad8b5cb2543be147fbe2e67bb6689d6f5e93b",
      "dark-formatted": "174b1194a4a64b0e539902102ada5de8e738f973699a0eb23f093a130cf28b8e",
      "dark-source": "90433c4e82f4aef66cd77e7e7865e62011ba8ae39906d89f141a9511e0b2f85b",
      "diagram-and-image": "a4360ddc29fffb54b6aefdfa271a94b75712b701b9f2e52435d91c74f3601fa7",
      "export-html": "33812fd04f920cff3baa3bbb4a825b669939d84cdad8353efe3f7c0bd9b4556f",
    },
  },
  {
    commit: "dee9f9fe042f9af9b255b4eda79f98fd08f1f0ff", // made with Celvrite 0.4.0
    files: {
      "pmd-preview": "6d18318b9de27b44d66da6a832e29beec7ad1a3570c1bdbbfd9c5bd9f4ff7d75",
      "pmd-source": "33ff02979a65a1753d20d80419e9f4a798168844b3e4e96a022b5e947c3a5725",
    },
  },
];
const OPTIONS = { lossless: true, effort: 6 };

const START = "<!-- screenshots:start (written by pnpm screenshots) -->";
const END = "<!-- screenshots:end -->";

const root = fileURLToPath(new URL("..", import.meta.url));
const clone = process.argv[2];
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

async function readOriginal(commit, file) {
  if (clone) return readFileSync(join(clone, file));
  const url = `https://raw.githubusercontent.com/EsyrisX/Celvrite/${commit}/${file}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** Decoded pixels, always as RGBA. */
async function pixels(image) {
  const { data, info } = await sharp(image)
    .toColourspace("srgb")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, size: `${info.width} x ${info.height} x ${info.channels}` };
}

// Everything is converted and verified before the first file is written.
const converted = [];
const all = ORIGINALS.flatMap(({ commit, files }) =>
  Object.entries(files).map(([name, expected]) => ({ commit, name, expected })),
);
for (const { commit, name, expected } of all) {
  const file = `${FOLDER}/${name}.png`;
  const png = await readOriginal(commit, file);
  if (sha256(png) !== expected)
    throw new Error(`${file}: not the expected file (commit ${commit})`);
  const webp = await sharp(png).webp(OPTIONS).toBuffer();
  const [before, after] = [await pixels(png), await pixels(webp)];
  if (before.size !== after.size || !before.data.equals(after.data)) {
    throw new Error(`${file}: the pixels are not identical after the conversion`);
  }
  converted.push({ commit, name, png, webp });
  console.log(`${name}: identical pixels, PNG ${png.length} bytes, WebP ${webp.length} bytes`);
}

mkdirSync(join(root, "site", FOLDER), { recursive: true });
for (const { name, webp } of converted)
  writeFileSync(join(root, "site", FOLDER, `${name}.webp`), webp);

const block = `${START}

Tool: [sharp](https://sharp.pixelplumbing.com) ${sharp.versions.sharp} (libwebp ${sharp.versions.webp}).
Command: \`pnpm screenshots\`, which runs \`sharp(png).webp(${JSON.stringify(OPTIONS)})\`.

| File | Original PNG | Commit | SHA-256 of the PNG | SHA-256 of the WebP |
| --- | --- | --- | --- | --- |
${converted
  .map(
    ({ commit, name, png, webp }) =>
      `| \`screenshots/${name}.webp\` | \`${FOLDER}/${name}.png\` | \`${commit.slice(0, 7)}\` | \`${sha256(png)}\` | \`${sha256(webp)}\` |`,
  )
  .join("\n")}

${END}`;
const sources = join(root, "SOURCES.md");
const text = readFileSync(sources, "utf8");
const [from, to] = [text.indexOf(START), text.indexOf(END)];
if (from < 0 || to < from) throw new Error("SOURCES.md: markers not found");
const updated = text.slice(0, from) + block + text.slice(to + END.length);
writeFileSync(
  sources,
  await format(updated, { ...(await resolveConfig(sources)), parser: "markdown" }),
);
