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

```bash
pnpm build && pnpm start -p 3100            # against a test database
APP_URL=http://localhost:3100 pnpm test:visual:compare
```

`compare.spec.ts` compares the shared shell (the header closed, and with its menu open) on every viewport. It also compares `<main>` for each page pair in `pages.ts` that has an `app` route. Each comparison produces:

- a **pixel diff** with `pixelmatch`, plus a diff PNG
- a **geometry diff**: the bounding boxes and key computed styles of matched elements

Results go in `tests/visual/output/compare/<viewport>/<name>.{diff.png,json}`.

**Target:** 0% differing pixels. Any page above 0.1% blocks the phase until it is fixed or added below as a named exception.

## Measurement notes

- On the app side the page root inside `<main>` (`main > .tpl`) is captured: the app's `<main>` is a flex item, so it keeps the last child's bottom margin, which collapses out of `<main>` in the template. The rendered pages are the same.
- A 1px height difference between the two captures is treated as rounding, and the bottom pixel row (which blends with whatever is below) is dropped. Larger height differences count as differing pixels.
- Run with `--workers 2` or fewer: more workers run out of memory in this sandbox and time out.

## Named exceptions

| # | Where | Difference | Reason |
| --- | --- | --- | --- |
| 1 | All pages, compared with `raw` | Typeface, glyph widths and Japanese line breaks | The site keeps Shippori Mincho and Noto Sans JP (`AGENTS.md`) |
| 2 | Text links, entry-card titles, `dt`, `strong` in body text | Rendered at weight 300 instead of 600/700 | Only Noto Sans JP 300 is loaded, and `font-synthesis` is off |
| 3 | Header | A utility row above the wordmark (language, search, donate, store, calendar, members) | Functional routes the template lacks. It is hidden during automated comparison |
| 4 | `video-teachings` | YouTube embeds render blank in the harness, and the browser's error icon appears at random | The sandbox blocks `youtube-nocookie.com`. Iframe contents are hidden on both sides during comparison; their boxes still count |
| 5 | Footer | The credit line (a link to the old site plus "制作プレビュー") becomes the site's footer links (organization overview, bylaws, privacy, MSB HQ) and the copyright line, in the same `.photo-credit` style | The credit line is a prototype marker, not site copy. The footer links are required site navigation |
| 6 | `index` (home) | Compact CMS News row beneath the hero, marked `data-tpl-extra` and hidden during automated comparison | MSBJ requested two recent announcements and removal of the Weekly Dharma Message from the homepage |
| 7 | `index` on `/en` | The hero heading is set horizontally at every width (the template's mobile treatment) | English text in vertical writing mode is unreadable. `/ja` is unchanged |
| 8 | `about`, `history`, `organization`, `lineage`, `modern-path`, `rinpoche`, `dungse` | The `.photo-credit` source line inside `<main>` (a link to the matching old msbjapan.org page, or "日本・米国MSBのプロフィールをもとに編集") is omitted. Hidden on the template side during comparison | Prototype provenance notes, like the footer credit (exception 5). The new site replaces the old one, so the links would point at pages being retired. Awaiting Trevor's confirmation |
| 9 | `participate` | The `#upcoming` "no dates confirmed" paragraph is hidden on both sides, and the app's upcoming-event list is `data-tpl-extra` | The app shows live events there (`getPublishedEvents`) and shows the template paragraph only when there are none, so its presence depends on data |
| 10 | `dharma-articles`, `dharma-*` | Horizontal thumbnail cards and right-aligned article photo with flowing text (stacked on small screens) | MSBJ approved the revised article layout. The original template remains a historical reference for these pages; manual review is needed for the intended visual differences |

## Results

| Date | Comparison | 1440 | 1280 | 768 | 390 | 375 |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-14 | Shell header | 0.005% | 0.006% | 0.002% | 0.022% | 0.020% |
| 2026-12-14 | Shell menu open (desktop submenu; mobile menu) | 0.006% | 0.006% | 0.002% | 0.003% | 0.003% |
| 2026-12-14 | `index` vs `/ja` (`<main>`, local DB with the three template books) | 0.025% | 0.022% | 0.029% | 0.017% | 0.017% |
| 2026-12-14 | `start` vs `/ja/start` (`<main>`) | 0% | 0% | 0% | 0% | 0% |
| 2026-12-14 | `about` vs `/ja/about` (`<main>`, exception 8 applied) | 0.0005% | 0.0002% | 0.0002% | 0.0005% | 0.0004% |
| 2026-12-14 | `teacher` vs `/ja/teachers` (`<main>`; the only diff is a 1px page-height rounding row) | 0.030% | 0.030% | 0.030% | 0.038% | 0.030% |
| 2026-12-14 | `path` vs `/ja/path` | 0% | 0% | 0% | 0% | 0% |
| 2026-12-14 | `lineage-training` vs `/ja/lineage-training` | 0.0001% | 0.0004% | 0.0001% | 0.0003% | 0.0004% |
| 2026-12-14 | `practice`, `nyingma-summer-seminar` vs `/ja/participate/…` | 0% | 0% | 0% | 0% | 0% |
| 2026-12-14 | `shedra` vs `/ja/participate/shedra` | 0.0012% | 0.0003% | 0.0003% | 0.0007% | 0.0011% |
| 2026-12-14 | `modern-path` vs `/ja/lineage/modern-path` (exception 8; diff is a 1px height-rounding row on a short page) | 0.090% | 0.057% | 0% | 0.090% | 0.091% |
| 2026-12-14 | `resources` vs `/ja/books` (local DB with the three template books) | 0% | 0% | 0% | 0% | 0% |
| 2026-12-14 | `video-teachings` vs `/ja/videos` (local DB with the five template videos; embeds hidden, exception 4) | 0% | 0% | 0.044% | 0% | 0.026% |
| 2026-12-14 | `lineage` vs `/ja/lineage/longchen-nyingtik` (exception 8) | 0.088% | 0.054% | 0.053% | 0.087% | 0.082% |
| 2026-12-14 | `participate` vs `/ja/participate` (exception 9; local DB with upcoming e2e events) | 0.0001% | 0.0001% | 0.0003% | 0.0005% | 0.0005% |
| 2026-12-14 | Teaching pages: `wisdom`, `msbj-link`, `dharma-articles`, 7 `topic-*`, 26 `dharma-*`, 4 `link-*` (local DB after the import with `--publish`) | worst 0.058% (`link-2019-01-21`); all 39 pages under the gate at every viewport | | | | |
| 2026-12-14 | **Full run: 55 comparisons × 5 viewports = 275, all under 0.1%** | | | | | |

All shell results are under the 0.1% gate. The few differing pixels are anti-aliasing at glyph edges.
