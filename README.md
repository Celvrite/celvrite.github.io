# Celvrite website

The website of [Celvrite](https://github.com/EsyrisX/Celvrite), a lightweight Markdown
editor for Windows, Linux and macOS: <https://celvrite.github.io>.

The home page, in English and French, presents Celvrite with an animated demonstration of
its two modes, its features and its screenshots. It works without JavaScript, and nothing
moves for visitors who asked their system for less motion.

Plain HTML, CSS and a little JavaScript, served as is by GitHub Pages: no framework, no
build step. The pages load nothing from other sites: no CDN, no web font, no analytics,
no cookie. A content security policy in each page enforces it.

| Path                          | Content                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `index.html`, `fr/index.html` | Home page in English and in French                                               |
| `404.html`                    | Missing page, in both languages                                                  |
| `assets/`                     | Styles, scripts and images; [`SOURCES.md`](assets/SOURCES.md) gives their origin |
| `scripts/`, `tests/`          | Development tools, never loaded by the pages                                     |

## See the site locally

```bash
node scripts/preview.mjs
```

Then open <http://localhost:8080/>. Only Node.js 22 or later is needed. Opening the HTML
files directly does not work: addresses start from the root of the site.

## Checks

```bash
pnpm install
pnpm check
```

`pnpm check` runs Prettier, `html-validate`, the checks of this site (internal links, no
outside resource, equivalent languages, contrast, reduced motion, demonstration, files copied from Celvrite,
screenshots, sharing images) and the tests of these checks. GitHub Actions runs the same command on every branch.

`pnpm og` writes the sharing images again after a change to a headline or to the logo.
`pnpm screenshots` downloads the screenshots of the Celvrite repository again and converts
them to lossless WebP.

## License

The code and texts of this site are released under the [MIT License](LICENSE).

The name “Celvrite” and its logos, symbol and icons are **reserved** and are not covered by
the MIT License: see
[`TRADEMARKS.md`](https://github.com/EsyrisX/Celvrite/blob/main/assets/brand/TRADEMARKS.md).
