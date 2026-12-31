/** Each check must find a fault introduced on purpose in a copy of the site. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKS, contrastRatio } from "../scripts/lib/checks.mjs";
import { stampedFiles } from "../scripts/lib/fingerprints.mjs";
import { readSite } from "../scripts/lib/site.mjs";

const site = readSite();

function edited(path, from, to) {
  const before = site.get(path).toString("utf8");
  const after = before.replace(from, to);
  assert.notEqual(after, before, `${from} not found in ${path}`);
  return new Map(site).set(path, Buffer.from(after));
}

function without(path) {
  const copy = new Map(site);
  assert.ok(copy.delete(path));
  return copy;
}

const LOGO = 'src="/assets/brand/logo-dark.svg"';
const CSS = "assets/css/site.css";

const PUBLISH = "../.github/workflows/publish.yml";
const CHECK = "../.github/workflows/check.yml";

const FAULTS = [
  ["safe publication", "whole repository", () => edited(PUBLISH, "path: site", "path: .")],
  [
    "safe publication",
    "from any branch",
    () => edited(PUBLISH, "branches: [main]", "branches: ['**']"),
  ],
  [
    "safe publication",
    "manual run from any branch",
    () => edited(PUBLISH, "if: github.ref == 'refs/heads/main'", "if: true"),
  ],
  ["safe publication", "without the checks", () => edited(PUBLISH, "    needs: check\n", "")],
  [
    "safe publication",
    "too many permissions",
    () => edited(PUBLISH, "contents: read", "contents: write"),
  ],
  [
    "safe publication",
    "permissions by default",
    () => edited(CHECK, "contents: read", "contents: write"),
  ],
  [
    "safe publication",
    "action not pinned",
    () => edited(PUBLISH, /deploy-pages@[0-9a-f]+/, "deploy-pages@v5"),
  ],
  ["safe publication", "no workflow", () => without(PUBLISH)],
  [
    "only the site is published",
    "working document",
    () => new Map(site).set("HANDOVER.md", Buffer.from("# HANDOVER")),
  ],
  [
    "only the site is published",
    "hidden file",
    () => new Map(site).set("assets/js/.env", Buffer.from("A=1")),
  ],
  ["only the site is published", "unknown page", () => new Map(site).set("old.html", Buffer.of())],
  ["internal links", "missing file", () => without("assets/js/site.js")],
  ["internal links", "missing anchor", () => edited("index.html", 'id="content"', 'id="other"')],
  ["internal links", "relative address", () => edited("404.html", LOGO, 'src="assets/x.svg"')],
  ["internal links", "http", () => edited("index.html", 'href="https://github', 'href="http://g')],
  [
    "no outside resource, security policy",
    "outside image",
    () => edited("index.html", LOGO, 'src="https://example.com/logo.svg"'),
  ],
  [
    "no outside resource, security policy",
    "weaker policy",
    () => edited("fr/index.html", "script-src 'self'", "script-src 'self' 'unsafe-inline'"),
  ],
  [
    "no outside resource, security policy",
    "inline script",
    () => edited("404.html", "</body>", "<script>1</script></body>"),
  ],
  [
    "no outside resource, security policy",
    "outside font",
    () => edited(CSS, "display: flex;", "background: url(https://example.com/f.woff2);"),
  ],
  [
    "no outside resource, security policy",
    "request from a script",
    () => edited("assets/js/site.js", "startDemo();", 'fetch("/x"); startDemo();'),
  ],
  [
    "English and French equivalent",
    "element missing in French",
    () => edited("fr/index.html", "<li>by EsyrisX</li>", ""),
  ],
  [
    "English and French equivalent",
    "wrong language",
    () => edited("fr/index.html", '<html lang="fr">', '<html lang="en">'),
  ],
  [
    "English and French equivalent",
    "language of the language link missing",
    () => edited("fr/index.html", ' lang="en" hreflang="en"', ' hreflang="en"'),
  ],
  [
    "English and French equivalent",
    "second main title",
    () => edited("index.html", /<h2 id="demo-title">(.*?)<\/h2>/, '<h1 id="demo-title">$1</h1>'),
  ],
  [
    "English and French equivalent",
    "feature missing in French",
    () => edited("fr/index.html", /<li class="feature">[\s\S]*?<\/li>/, ""),
  ],
  [
    "English and French equivalent",
    "screenshot missing in English",
    () => edited("index.html", /<li>\s*<figure[\s\S]*?<\/li>/, ""),
  ],
  [
    "English and French equivalent",
    "different screenshot in French",
    () => edited("fr/index.html", 'src="/assets/screenshots/dark', 'src="/assets/screenshots/x'),
  ],
  [
    "English and French equivalent",
    "PMD link different in French",
    () => edited("fr/index.html", "https://portablemarkdown.com", "https://example.com"),
  ],
  [
    "English and French equivalent",
    "navigation link different in French",
    () => edited("fr/index.html", 'href="/fr/nouveautes/"', 'href="/fr/telechargement/"'),
  ],
  [
    "English and French equivalent",
    "note about the language of the screenshots missing",
    () => edited("fr/index.html", /<p class="screenshots-language">.*?<\/p>/, ""),
  ],
  ["demonstration complete", "announced", () => edited("index.html", ' aria-hidden="true"', "")],
  [
    "demonstration complete",
    "button inside the window",
    () => edited("fr/index.html", "<span>☑</span>", "<button type='button'>☑</button>"),
  ],
  [
    "demonstration complete",
    "controls visible without script",
    () => edited("index.html", /(class="demo-controls"[^>]*?)\shidden/, "$1"),
  ],
  [
    "demonstration complete",
    "different documents",
    () => edited("fr/index.html", "Carte du sentier", "Boussole"),
  ],
  [
    "demonstration complete",
    "source shown without script",
    () => edited("index.html", 'data-mode="preview"', 'data-mode="raw"'),
  ],
  [
    "demonstration complete",
    "preview different from the body",
    () => edited("index.html", "Way back: 50 minutes</p>", "Way back: 55 minutes</p>"),
  ],
  [
    "demonstration complete",
    "hour before the change in the final state",
    () => edited("fr/index.html", 'data-after="9">9<', 'data-after="9">8<'),
  ],
  [
    "demonstration complete",
    "wrong count",
    () => edited("fr/index.html", /(\d+) caractères</, "1$1 caractères<"),
  ],
  ["screenshots complete", "wrong size", () => edited("index.html", 'height="800"', 'height="80"')],
  [
    "screenshots complete",
    "no caption",
    () => edited("index.html", /<figcaption>.*?</, "<figcaption><"),
  ],
  [
    "screenshots complete",
    "no description",
    () => edited("fr/index.html", /alt="Celvrite en thème clair[^"]*"/, 'alt=""'),
  ],
  [
    "screenshots complete",
    "loaded at once",
    () => edited("fr/index.html", 'loading="lazy"', 'loading="eager"'),
  ],
  [
    "screenshots complete",
    "link to another file",
    () =>
      edited(
        "index.html",
        'href="/assets/screenshots/light-source',
        'href="/assets/screenshots/dark-source',
      ),
  ],
  [
    "screenshots complete",
    "file not shown",
    () =>
      new Map(site).set(
        "assets/screenshots/new.webp",
        site.get("assets/screenshots/dark-source.webp"),
      ),
  ],
  [
    "screenshots complete",
    "file no longer shown in French",
    () =>
      edited(
        "fr/documentation/index.html",
        /<li>\s*<figure(?:(?!<\/li>)[\s\S])*pmd-source[\s\S]*?<\/li>/,
        "",
      ),
  ],
  [
    "screenshots complete",
    "loaded at once on an inner page",
    () => edited("docs/index.html", 'loading="lazy"', 'loading="eager"'),
  ],
  [
    "screenshots complete",
    "lossy file",
    () => {
      const file = Buffer.from(site.get("assets/screenshots/dark-source.webp"));
      file.write("VP8 ", 12, "latin1");
      return new Map(site).set("assets/screenshots/dark-source.webp", file);
    },
  ],
  [
    "English and French equivalent",
    "command different in French",
    () => edited("fr/telechargement/index.html", "sha256sum --check", "sha256sum"),
  ],
  [
    "English and French equivalent",
    "paragraph missing in the French download page",
    () => edited("fr/telechargement/index.html", /<h3>macOS<\/h3>/, ""),
  ],
  [
    "English and French equivalent",
    "version missing in French",
    () => edited("fr/nouveautes/index.html", "v0.1.1", "v0.1.0"),
  ],
  [
    "English and French equivalent",
    "different date in French",
    () => edited("fr/nouveautes/index.html", "2026-12-24", "2026-12-25"),
  ],
  [
    "English and French equivalent",
    "language link to the home page",
    () => edited("download/index.html", 'href="/fr/telechargement/"', 'href="/fr/"'),
  ],
  [
    "English and French equivalent",
    "hreflang to the home page",
    () =>
      edited(
        "fr/nouveautes/index.html",
        'hreflang="en" href="https://celvrite.github.io/whats-new/"',
        'hreflang="en" href="https://celvrite.github.io/"',
      ),
  ],
  [
    "English and French equivalent",
    "wrong lang on an inner page",
    () => edited("fr/nouveautes/index.html", '<html lang="fr">', '<html lang="en">'),
  ],
  [
    "English and French equivalent",
    "sharing address of another page",
    () =>
      edited(
        "download/index.html",
        'og:url" content="https://celvrite.github.io/download/"',
        'og:url" content="https://celvrite.github.io/"',
      ),
  ],
  [
    "download page without version",
    "file name with a version",
    () => edited("download/index.html", "Celvrite-linux-amd64.deb", "Celvrite_0.3.0_amd64.deb"),
  ],
  [
    "download page without version",
    "link to one release",
    () => edited("fr/telechargement/index.html", "releases/latest", "releases/tag/v0.3.0"),
  ],
  [
    "download page without version",
    "link to another release besides the files",
    () =>
      edited(
        "download/index.html",
        /<p class="head-note">/,
        '<p class="head-note"><a href="https://github.com/EsyrisX/Celvrite/releases">All</a>',
      ),
  ],
  [
    "download page without version",
    "direct link to a file that does not exist",
    () =>
      edited(
        "download/index.html",
        "download/Celvrite-linux-x86_64.rpm",
        "download/Celvrite-linux-amd64.rpm",
      ),
  ],
  [
    "download page without version",
    "same MSI twice",
    () =>
      edited(
        "fr/telechargement/index.html",
        "download/Celvrite-windows-x64-fr-FR.msi",
        "download/Celvrite-windows-x64-en-US.msi",
      ),
  ],
  [
    "download page without version",
    "name shown different from the file of the button",
    () =>
      edited(
        "download/index.html",
        "<code>Celvrite-windows-x64-setup.exe",
        "<code>Celvrite-windows-x64-en-US.msi",
      ),
  ],
  [
    "download page without version",
    "name shown different from the file of the menu",
    () =>
      edited(
        "fr/telechargement/index.html",
        "<code>Celvrite-linux-amd64.AppImage",
        "<code>Celvrite-linux-x86_64.rpm",
      ),
  ],
  [
    "download page without version",
    "advised file and file of the menu swapped",
    () => edited("download/index.html", /setup\.exe([\s\S]*?)en-US\.msi/, "en-US.msi$1setup.exe"),
  ],
  [
    "download page without version",
    "menu opened from the start",
    () =>
      edited(
        "download/index.html",
        '<details class="get-more">',
        '<details class="get-more" open>',
      ),
  ],
  [
    "download page without version",
    "menu that needs a script",
    () =>
      edited(
        "fr/telechargement/index.html",
        /<details class="get-more">([\s\S]*?)<\/details>/,
        '<div class="get-more">$1</div>',
      ),
  ],
  [
    "download page without version",
    "arrow without a name",
    () => edited("download/index.html", ' aria-label="Other files for Linux"', ""),
  ],
  [
    "download page without version",
    "another number than the start of the updates",
    () => edited("download/index.html", /Since\s+0\.5\.1,/, "Since 0.5.2,"),
  ],
  [
    "download page without version",
    "number of the start of the updates used elsewhere",
    () => edited("fr/telechargement/index.html", "Choisissez votre système.", "Celvrite 0.5.1."),
  ],
  [
    "download page without version",
    "word of the other language",
    () => edited("download/index.html", "'FAILED'", "'ÉCHEC'"),
  ],
  [
    "download page without version",
    "system marked without script",
    () => edited("download/index.html", '<p class="badge" hidden>', '<p class="badge">'),
  ],
  [
    "download page without version",
    "system that platform.js does not know",
    () => edited("fr/telechargement/index.html", 'data-system="macos"', 'data-system="mac"'),
  ],
  [
    "home button to the right file",
    "button without script not to the download page",
    () =>
      edited(
        "index.html",
        /id="download"\s+href="\/download\/"/,
        'id="download" href="https://github.com/EsyrisX/Celvrite/releases/latest"',
      ),
  ],
  [
    "home button to the right file",
    "French button to the English page",
    () =>
      edited(
        "fr/index.html",
        /id="download"\s+href="\/fr\/telechargement\/"/,
        'id="download" href="/download/"',
      ),
  ],
  [
    "home button to the right file",
    "another file than the advised one",
    () => edited("index.html", "Celvrite-linux-amd64.deb", "Celvrite-linux-x86_64.rpm"),
  ],
  [
    "home button to the right file",
    "label missing",
    () => edited("fr/index.html", "data-label-macos", "data-label-mac"),
  ],
  [
    "home button to the right file",
    "link to the other files shown without script",
    () => edited("index.html", /(class="more-files"[^>]*) hidden/, "$1"),
  ],
  [
    "PDF export on the three systems",
    "old limitation back in English",
    () => edited("docs/index.html", "kept as source text", "on Windows\n only"),
  ],
  [
    "PDF export on the three systems",
    "old limitation back in French",
    () => edited("fr/index.html", "Le PDF a des", "Sous Windows seulement, le PDF a des"),
  ],
  [
    "update check not denied",
    "old privacy card back in English",
    () => edited("index.html", "sends nothing without your consent", "sends nothing"),
  ],
  [
    "update check not denied",
    "old privacy text back in French",
    () =>
      edited(
        "fr/documentation/index.html",
        "télémétrie. Une",
        "télémétrie, aucune\n recherche de mise à jour. Une",
      ),
  ],
  [
    "update check not denied",
    "old sentence back on the English download page",
    () =>
      edited(
        "download/index.html",
        /Since\s+0\.5\.1,/,
        "Celvrite does not check for\n updates by itself. Since 0.5.1,",
      ),
  ],
  [
    "update check not denied",
    "old sentence back on the French download page",
    () =>
      edited(
        "fr/telechargement/index.html",
        /Depuis\s+la\s+0\.5\.1,/,
        "Celvrite ne recherche pas les mises à\n jour lui-même. Depuis la 0.5.1,",
      ),
  ],
  [
    "same menu everywhere",
    "link missing on one page",
    () =>
      edited("fr/nouveautes/index.html", '<a href="/fr/telechargement/">Téléchargement</a>', ""),
  ],
  [
    "same menu everywhere",
    "current page not marked",
    () => edited("download/index.html", ' aria-current="page"', ""),
  ],
  [
    "no outside resource, security policy",
    "inner page without policy",
    () => edited("download/index.html", "default-src 'none'", "default-src *"),
  ],
  [
    "internal links",
    "missing section on an inner page",
    () => edited("fr/telechargement/index.html", 'id="check"', 'id="x"'),
  ],
  [
    "documentation complete",
    "section missing from the contents",
    () => edited("docs/index.html", /<li><a href="#privacy">.*?<\/li>/, ""),
  ],
  [
    "documentation complete",
    "contents that cannot be folded",
    () => edited("docs/index.html", /<summary>.*?<\/summary>/, ""),
  ],
  [
    "documentation complete",
    "title changed, not the contents",
    () => edited("fr/documentation/index.html", ">Vie privée</h2>", ">Données</h2>"),
  ],
  [
    "documentation complete",
    "shortcut missing",
    () => edited("docs/index.html", /<tr>\s*<th scope="row"><kbd>Ctrl\+W<\/kbd>[\s\S]*?<\/tr>/, ""),
  ],
  [
    "English and French equivalent",
    "different anchor in French",
    () =>
      edited("fr/documentation/index.html", /#exports"|id="exports"/g, (found) =>
        found.replace("exports", "formats"),
      ),
  ],
  [
    "English and French equivalent",
    "row of losses missing in French",
    () =>
      edited(
        "fr/documentation/index.html",
        /<tr>\s*<th scope="row">Images distantes[\s\S]*?<\/tr>/,
        "",
      ),
  ],
  [
    "English and French equivalent",
    "link to another section",
    () =>
      edited("fr/documentation/index.html", "telechargement/#warnings", "telechargement/#check"),
  ],
  [
    "versions in order",
    "former version still marked as the latest",
    () =>
      edited(
        "whats-new/index.html",
        '<li class="release">',
        '<li class="release is-latest"><p class="badge">Latest version</p>',
      ),
  ],
  [
    "versions in order",
    "versions out of order",
    () => edited("fr/nouveautes/index.html", ">0.2.0</h2>", ">0.5.0</h2>"),
  ],
  [
    "versions in order",
    "notes of another version",
    () => edited("whats-new/index.html", "releases/tag/v0.4.0", "releases/tag/v0.3.0"),
  ],
  [
    "tables labelled for phones",
    "label missing",
    () => edited("docs/index.html", ' data-label="PDF"', ""),
  ],
  [
    "tables labelled for phones",
    "label of another column",
    () => edited("fr/documentation/index.html", 'data-label="PMD"', 'data-label="PDF"'),
  ],
  [
    "tables labelled for phones",
    "heading changed, not the labels",
    () => edited("docs/index.html", '<th scope="col">PMD</th>', '<th scope="col">Portable</th>'),
  ],
  [
    "tables labelled for phones",
    "value missing",
    () => edited("fr/documentation/index.html", /<td data-label="HTML">.*?<\/td>/, ""),
  ],
  [
    "English and French equivalent",
    "label different in French",
    () => edited("fr/documentation/index.html", 'data-label="HTML"', 'data-label="Page"'),
  ],
  ["colors and contrast", "low contrast", () => edited(CSS, "--mist: #c3cde0", "--mist: #3044ef")],
  [
    "colors and contrast",
    "low contrast in the light theme",
    () => edited(CSS, "--text-soft: #465063", "--text-soft: #8a94a6"),
  ],
  [
    "colors and contrast",
    "low contrast in the dark theme",
    () => edited(CSS, /--link: #3de7ab/g, "--link: #3044ef"),
  ],
  [
    "colors and contrast",
    "two different dark themes",
    () => edited(CSS, "--card: #13223e", "--card: #14233f"),
  ],
  [
    "colors and contrast",
    "color without a dark value",
    () => edited(CSS, /    --control: #6f82a6;\n/g, ""),
  ],
  [
    "theme on every page",
    "script missing from one page",
    () => edited("404.html", /<script src="\/assets\/js\/theme\.js[^>]*><\/script>/, ""),
  ],
  [
    "theme on every page",
    "script after the styles",
    () =>
      edited(
        "docs/index.html",
        /(<script src="\/assets\/js\/theme\.js[^>]*><\/script>)\s*(<link rel="stylesheet"[^>]*>)/,
        "$2$1",
      ),
  ],
  [
    "theme on every page",
    "script loaded as a module",
    () =>
      edited(
        "fr/index.html",
        '<script src="/assets/js/theme',
        '<script type="module" src="/assets/js/theme',
      ),
  ],
  [
    "theme on every page",
    "button visible without script",
    () => edited("index.html", /(data-label-system="[^"]*")\s+hidden/, "$1"),
  ],
  [
    "theme on every page",
    "text of the button in the other language",
    () =>
      edited(
        "fr/nouveautes/index.html",
        'data-label-system="Revenir au thème du système"',
        'data-label-system="Use the system theme"',
      ),
  ],
  [
    "no outside resource, security policy",
    "drawing that loads an image",
    () =>
      edited("assets/icons/pmd.svg", "</svg>", '<image href="https://example.com/x.png"/></svg>'),
  ],
  [
    "no outside resource, security policy",
    "storage in another script",
    () =>
      edited(
        "assets/js/site.js",
        "startDemo();",
        'localStorage.setItem("theme", "x"); startDemo();',
      ),
  ],
  [
    "no outside resource, security policy",
    "something else stored by the script of the theme",
    () =>
      edited(
        "assets/js/theme.js",
        'localStorage.removeItem("theme")',
        'localStorage.setItem("visits", 1)',
      ),
  ],
  [
    "colors and contrast",
    "color outside :root",
    () => edited(CSS, "color: var(--white);", "color: #abcdef;"),
  ],
  [
    "tables labelled for phones",
    "wrong label in the table of PMD files",
    () => edited("docs/index.html", 'data-label="Markdown"', 'data-label="PMD"'),
  ],
  [
    "documentation complete",
    "no section about PMD files",
    () =>
      edited(
        "docs/index.html",
        /<section class="topic" aria-labelledby="pmd">[\s\S]*?<\/section>/,
        "",
      ),
  ],
  [
    "styles and scripts with their fingerprint",
    "style changed, old address",
    () => edited(CSS, ":root {", ":root {\n  /* changed */"),
  ],
  [
    "styles and scripts with their fingerprint",
    "script of the page changed, old address",
    () => edited("assets/js/site.js", "startDemo();", "startDemo(null);"),
  ],
  [
    "styles and scripts with their fingerprint",
    "imported module changed, old address",
    () => edited("assets/js/demo-timeline.js", "const TICK = 8200", "const TICK = 8300"),
  ],
  [
    "styles and scripts with their fingerprint",
    "style without fingerprint",
    () => edited("fr/documentation/index.html", /site\.css\?v=\w+/, "site.css"),
  ],
  [
    "styles and scripts with their fingerprint",
    "module without fingerprint",
    () => edited("assets/js/site.js", /demo\.js\?v=\w+/, "demo.js"),
  ],
  [
    "styles and scripts with their fingerprint",
    "address written in a way that is not recognized",
    () => edited("index.html", /src="\/assets\/js\/site\.js[^"]*"/, "src='/assets/js/site.js'"),
  ],
  [
    "motion stopped on request",
    "transition for everyone",
    () => edited(CSS, "  text-underline-offset: 0.2em;", "  transition: color 1s;"),
  ],
  [
    "motion stopped on request",
    "animation in another media query",
    () => edited(CSS, "    grid-template-columns: 1fr;", "    animation: reveal 1s;"),
  ],
  [
    "motion stopped on request",
    "motion only for reduced motion",
    () => edited(CSS, "prefers-reduced-motion: no-preference", "prefers-reduced-motion: reduce"),
  ],
  [
    "motion stopped on request",
    "script that ignores the preference",
    () => edited("assets/js/reveal.js", "(prefers-reduced-motion: reduce)", "print"),
  ],
  [
    "motion stopped on request",
    "contents that scroll by themselves",
    () => edited("assets/js/toc.js", "details.open = false;", "link.scrollIntoView();"),
  ],
  [
    "motion stopped on request",
    "lights that never stop",
    () => edited(CSS, "glide-blue 5s ease-out", "glide-blue 5s ease-out infinite"),
  ],
  [
    "motion stopped on request",
    "lights that move for too long",
    () => edited(CSS, "glide-green 5s", "glide-green 24s"),
  ],
  [
    "everything visible without script",
    "card waiting for a script",
    () => edited("docs/index.html", 'class="card wide"', 'class="card wide reveal"'),
  ],
  [
    "everything visible without script",
    "section hidden in the page",
    () =>
      edited(
        "fr/telechargement/index.html",
        'aria-labelledby="check"',
        'aria-labelledby="check" hidden',
      ),
  ],
  [
    "everything visible without script",
    "cards hidden by the style",
    () =>
      edited(
        CSS,
        "  min-width: 0;\n  padding: 1.5rem;\n  border: 1px solid var(--line);\n  border-top-width",
        "  opacity: 0;\n  border-top-width",
      ),
  ],
  [
    "copied and converted files as listed",
    "logo modified",
    () => edited("assets/brand/logo.svg", "#3044EF", "#3044EE"),
  ],
  [
    "copied and converted files as listed",
    "file not listed",
    () => new Map(site).set("assets/brand/new.svg", Buffer.from("<svg/>")),
  ],
  [
    "copied and converted files as listed",
    "screenshot replaced",
    () => new Map(site).set("assets/screenshots/dark-source.webp", Buffer.from("other")),
  ],
  [
    "sharing images up to date",
    "headline changed",
    () => edited("fr/index.html", ">Un fichier Markdown, deux", ">Un fichier Markdown, trois"),
  ],
];

for (const [name, fault, make] of FAULTS) {
  test(`${name}: finds "${fault}"`, () => {
    assert.deepEqual(CHECKS[name](site), [], "the site itself must be correct");
    assert.notEqual(CHECKS[name](make()).length, 0);
  });
}

test("contrast ratio: known values", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#3044ef", "#0c1930").toFixed(2), "2.67");
});

test("fingerprints: a change to a module reaches the pages, and only the right addresses", () => {
  const scriptOf = (files) => files.get("index.html").match(/site\.js\?v=(\w+)/)[1];
  const styleOf = (files) => files.get("index.html").match(/site\.css\?v=(\w+)/)[1];
  const before = stampedFiles(site);
  // demo-timeline.js is imported by demo.js, itself imported by site.js.
  const after = stampedFiles(
    edited("assets/js/demo-timeline.js", "const TICK = 8200", "const TICK = 8300"),
  );
  assert.notEqual(scriptOf(after), scriptOf(before));
  assert.equal(styleOf(after), styleOf(before));
  assert.equal(
    after.get("assets/js/site.js").match(/platform\.js\?v=\w+/)[0],
    before.get("assets/js/site.js").match(/platform\.js\?v=\w+/)[0],
  );
});

test("fingerprints: once written, they pass the check and do not change again", () => {
  const changed = edited("assets/js/demo-timeline.js", "const TICK = 8200", "const TICK = 8300");
  const written = new Map(changed);
  for (const [path, text] of stampedFiles(changed)) written.set(path, Buffer.from(text));
  assert.deepEqual(CHECKS["styles and scripts with their fingerprint"](written), []);
  assert.deepEqual(stampedFiles(written), stampedFiles(changed));
});
