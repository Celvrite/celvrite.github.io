# Origin of the files

Files copied from the [Celvrite repository](https://github.com/EsyrisX/Celvrite), tag
`v0.2.0` (commit `5ad5fbbb0f5209868fe7078ad02b86db87b23202`), **without any change**.
`pnpm check:site` compares each file with its SHA-256 below. In the first column, paths start from
`site/assets/`.

The Celvrite name, logos, symbol and icons are reserved: they are not covered by the MIT
License of this repository. See
[`TRADEMARKS.md`](https://github.com/EsyrisX/Celvrite/blob/v0.2.0/assets/brand/TRADEMARKS.md).

| File                  | Original                     | SHA-256                                                            |
| --------------------- | ---------------------------- | ------------------------------------------------------------------ |
| `brand/favicon.ico`   | `assets/brand/favicon.ico`   | `64fc7c76b73ea0f59cbe6bf7dd89654057bb141c5b626f909fa1ce9892e6fafa` |
| `brand/favicon.svg`   | `assets/brand/favicon.svg`   | `247d5d0c7cc38126da27632d731b82f567b41384f575dd9b311edcffac774f03` |
| `brand/icon.svg`      | `assets/brand/icon.svg`      | `83b2aa05873363ed97aad46d9166b530db77fb4abed058240625037ce3160239` |
| `brand/logo-dark.svg` | `assets/brand/logo-dark.svg` | `996936a35ec12da2865a949256bdb359efe582ee3bf81f7c6dedf38d3230e0d2` |
| `brand/logo.svg`      | `assets/brand/logo.svg`      | `d2d154fe30d0091da20cf02eca7205beebc65bccf2d5bfc91fd3b744daabfbfd` |

## Converted files

Screenshots of the same repository, **converted** from PNG to lossless WebP: six at the tag
`v0.2.0` (commit `5ad5fbbb0f5209868fe7078ad02b86db87b23202`), two at the commit
`dee9f9fe042f9af9b255b4eda79f98fd08f1f0ff`, made with Celvrite 0.4.0. The decoded
pixels are identical to the original, which the script verifies. The PNG files are not kept
here: the script reads them again from the Celvrite repository.

`pmd-preview` and `pmd-source` show `invoice.pmd`, a sample file of the
[Portable Markdown specification](https://github.com/portable-markdown/spec) (MIT License).

<!-- screenshots:start (written by pnpm screenshots) -->

Tool: [sharp](https://sharp.pixelplumbing.com) 0.35.6 (libwebp 1.6.0).
Command: `pnpm screenshots`, which runs `sharp(png).webp({"lossless":true,"effort":6})`.

| File                                 | Original PNG                               | Commit    | SHA-256 of the PNG                                                 | SHA-256 of the WebP                                                |
| ------------------------------------ | ------------------------------------------ | --------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `screenshots/light-formatted.webp`   | `assets/screenshots/light-formatted.png`   | `5ad5fbb` | `21aa9bd0ecd3356887ae8af13f1f494ddf0a137fa618d2e74a8647d39d65b21f` | `976d24eca81b03980416ce94234fafbb8dbed03e517f53cde76a582be41625cd` |
| `screenshots/light-source.webp`      | `assets/screenshots/light-source.png`      | `5ad5fbb` | `1b796b3666a8a3ca20ff87b00a5ad8b5cb2543be147fbe2e67bb6689d6f5e93b` | `ea0d85ddab48ad414c13d78046ed4e9630a701e0a30d5e7fc22cf76349feb877` |
| `screenshots/dark-formatted.webp`    | `assets/screenshots/dark-formatted.png`    | `5ad5fbb` | `174b1194a4a64b0e539902102ada5de8e738f973699a0eb23f093a130cf28b8e` | `747d91f680c041b462ef4fc4c69edf130c315c07763ce94d8b5c35d522254a80` |
| `screenshots/dark-source.webp`       | `assets/screenshots/dark-source.png`       | `5ad5fbb` | `90433c4e82f4aef66cd77e7e7865e62011ba8ae39906d89f141a9511e0b2f85b` | `1d255b7eab1dc41f2540f9be30b178e39cab0cedf116948ecf52423d48f9fb66` |
| `screenshots/diagram-and-image.webp` | `assets/screenshots/diagram-and-image.png` | `5ad5fbb` | `a4360ddc29fffb54b6aefdfa271a94b75712b701b9f2e52435d91c74f3601fa7` | `7288719776fb523d361712fa63c871ec8513595caecc67308ef46144e4ae476b` |
| `screenshots/export-html.webp`       | `assets/screenshots/export-html.png`       | `5ad5fbb` | `33812fd04f920cff3baa3bbb4a825b669939d84cdad8353efe3f7c0bd9b4556f` | `5591ae810d42ada9fd55ee95216a5681cd2af2a1d83a840c415a6ff829b122a9` |
| `screenshots/pmd-preview.webp`       | `assets/screenshots/pmd-preview.png`       | `dee9f9f` | `6d18318b9de27b44d66da6a832e29beec7ad1a3570c1bdbbfd9c5bd9f4ff7d75` | `e6421b7a382841e49c9825bcd7f09949feec21555fa5a4e0fbabe8b4891702e5` |
| `screenshots/pmd-source.webp`        | `assets/screenshots/pmd-source.png`        | `dee9f9f` | `33ff02979a65a1753d20d80419e9f4a798168844b3e4e96a022b5e947c3a5725` | `47aaea4b3d3983066abdd159916a7659bb4e6f139ad9341d7dc5e421049b967a` |

<!-- screenshots:end -->

## Files made in this repository

- `og/og-en.png` and `og/og-fr.png`: sharing images (Open Graph), written by `pnpm og`
  (`scripts/og-images.mjs`) from `brand/logo-dark.svg`, `brand/icon.svg` and the headline
  of each page. Never edited by hand. Their text is drawn with the Inter font (SIL Open
  Font License 1.1), a development dependency that visitors never load.
