# Fonts

Self-hosted WOFF2 subsets, copied from the official Fontsource packages:

- **Unbounded 500** (cyrillic, latin) — `@fontsource/unbounded` 5.3.1
- **Onest 400/500/600** (cyrillic, latin) — `@fontsource/onest` 5.3.2

Both families are licensed under the SIL Open Font License 1.1; see
`OFL-Unbounded.txt` and `OFL-Onest.txt`. Only the subsets actually used by the
site are kept (no latin-ext, cyrillic-ext, vietnamese, math or symbols), which
keeps the total font payload around 105 KB.
