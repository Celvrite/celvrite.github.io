# Origin of the files

Files copied from the [Celvrite repository](https://github.com/EsyrisX/Celvrite), tag
`v0.2.0` (commit `edc9bbe8971157ea7aad612f79a56ad2cd9ccfc4`), **without any change**.
`pnpm check:site` compares each file with its SHA-256 below.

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

## Files made in this repository

- `og/og-en.png` and `og/og-fr.png`: sharing images (Open Graph), written by `pnpm og`
  (`scripts/og-images.mjs`) from `brand/logo-dark.svg`, `brand/icon.svg` and the headline
  of each page. Never edited by hand. Their text is drawn with the Inter font (SIL Open
  Font License 1.1), a development dependency that visitors never load.
