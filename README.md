# Celvrite website

The website of [Celvrite](https://github.com/EsyrisX/Celvrite), a lightweight Markdown
editor for Windows, Linux and macOS: <https://celvrite.github.io>.

The home page, in English and French, presents Celvrite with an animated demonstration of
its two modes and of PMD files, its features and its screenshots. The site follows the light
or dark theme of the system; a button forces the other one, and this choice is the only thing
kept on the device. It works without JavaScript, and nothing moves for visitors who asked their
system for less motion.

Plain HTML, CSS and a little JavaScript: no framework, no build step. The pages load nothing
from other sites: no CDN, no web font, no analytics, no cookie. A content security policy in
each page enforces it.

| Path                                        | Content                              |
| ------------------------------------------- | ------------------------------------ |
| `site/`                                     | The published site, and nothing else |
| `site/index.html`, `site/fr/index.html`     | Home page in English and in French   |
| `site/download/`, `site/fr/telechargement/` | Download page                        |
| `site/docs/`, `site/fr/documentation/`      | Documentation                        |
| `site/whats-new/`, `site/fr/nouveautes/`    | What's new: the published versions   |
| `site/404.html`                             | Missing page, in both languages      |
| `site/assets/`                              | Styles, scripts and images           |
| [`SOURCES.md`](SOURCES.md)                  | Origin of the images                 |
| `scripts/`, `tests/`                        | Development tools, not published     |

GitHub Actions publishes `site/` from the `main` branch, once the checks pass
([`publish.yml`](.github/workflows/publish.yml)).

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

`pnpm check` runs Prettier, `html-validate`, the checks of this site and the tests of these
checks: internal links, no outside resource, equivalent languages, same menu, no version
number on the download page, documentation complete, up-to-date fingerprints, contrast, reduced motion, demonstration,
themes, content visible without script, files copied from Celvrite, screenshots, sharing images, content of `site/`, workflows. GitHub Actions runs the
same command on every branch.

`pnpm stamp` must be run after any change to a style or a script: it writes the fingerprint of
each file in its address (`site.css?v=...`), so that browsers never use an old copy. The result
is committed: nothing is computed when the site is published.

`pnpm og` writes the sharing images again after a change to a headline or to the logo.
`pnpm screenshots` downloads the screenshots of the Celvrite repository again and converts
them to lossless WebP.

## License

The code and texts of this site are released under the [MIT License](LICENSE).

The name “Celvrite” and its logos, symbol and icons are **reserved** and are not covered by
the MIT License: see
[`TRADEMARKS.md`](https://github.com/EsyrisX/Celvrite/blob/main/assets/brand/TRADEMARKS.md).
