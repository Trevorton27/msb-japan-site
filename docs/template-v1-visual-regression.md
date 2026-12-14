# Template v1 — visual regression

This harness compares each migrated page with its template v1 reference. Every page is captured at 5 viewports, full page, at device scale 1.

## Running it

```bash
# Reference: 58 pages × 5 viewports × 2 variants, plus a menu-open state
pnpm test:visual:reference
# In the cloud container, point at the preinstalled Chromium:
PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm test:visual:reference
```

| Piece | Location |
| --- | --- |
| Reference source | `vendor/template-v1/site` (template commit `643b4c1`), served by `tests/visual/template-server.mjs` on :8000. Images come from `public/images/tpl` |
| Output | `tests/visual/output/` (gitignored, regenerated on demand, about 70 MB per viewport) |
| Page and viewport list | `tests/visual/pages.ts` |

Viewports are 1440×900, 1280×800, 768×1024, 390×844 and 375×812.

## Two reference variants

- **`raw`** is the template exactly as designed. It uses system fonts (Hiragino and Yu, which fall back to IPA and WenQuanYi on Linux). Use it for human review of the intended look.
- **`normalized`** is the same page with the app's fonts injected: Shippori Mincho 400–700 and Noto Sans JP 300, with `font-synthesis: none`. **Automated diffs run against this variant.** The site keeps its current fonts (Trevor's decision, 2026-12-14), so this variant isolates layout, spacing and color from typeface.

## Comparison

The comparison (`compare.spec.ts`) is added in Phase 3. It needs the app running with `next start` against a fixture Neon branch. For each page pair in `pages.ts` with an `app` route, it produces:

- a **pixel diff** with `pixelmatch`, plus a diff PNG
- a **geometry diff**: the bounding boxes and key computed styles of matched elements

**Target:** 0% differing pixels. Any page above 0.1% blocks the phase until it is fixed or added below as a named exception.

## Named exceptions

| # | Where | Difference | Reason |
| --- | --- | --- | --- |
| 1 | All pages, compared with `raw` | Typeface, glyph widths and Japanese line breaks | The site keeps Shippori Mincho and Noto Sans JP (`AGENTS.md`) |
| 2 | Text links, entry-card titles, `dt`, `strong` in body text | Rendered at weight 300 instead of 600/700 | Only Noto Sans JP 300 is loaded, and `font-synthesis` is off |
| 3 | Header | A utility row above the wordmark (language, search, donate, store, calendar, members) | Functional routes the template lacks. It is hidden during automated comparison |
| 4 | `video-teachings` | YouTube embeds render blank in the harness | The sandbox blocks `youtube-nocookie.com`. The same blank state applies to both sides |
