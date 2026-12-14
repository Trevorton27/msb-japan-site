# Template v1 route map

Every template page maps to a route in this app. No existing app route is removed.

The template's `.html` filenames were never public URLs, so they need no redirects. Redirects (308) are added only where a new page replaces an existing app URL. Each route exists under both `/ja` and `/en`.

## Template pages

| Template page | Route | Action | Data |
| --- | --- | --- | --- |
| `index.html` | `/` | Reuse the route, rebuild the page | Static copy; `Book` |
| `start.html` | `/start` | Reuse, rebuild | Static copy |
| `about.html` (`#vision`, `#sangha`, `#centers`) | `/about` | Reuse, rebuild | Static copy (centers too, until the production `DharmaCenter` rows are confirmed) |
| `wisdom.html` | `/teachings` | Reuse as the landing page (done, Phase 6) | `Topic`; other published posts listed after it |
| `topic-*.html` (7) | `/teachings/topics/[topic]` | New (done, Phase 6) | ContentPost × Topic (primary or related) |
| `msbj-link.html` | `/teachings/msbj-link` | New static segment, which takes precedence over `[slug]` (done, Phase 6) | ContentPost, `format = MSBJ_LINK` |
| `link-*.html` (4) | `/teachings/msbj-link/[slug]` | New (done, Phase 6) | ContentPost |
| `dharma-articles.html` | `/blog` | Reuse, rebuild the listing (done, Phase 6) | ContentPost, `format = DHARMA_ARTICLE`; BLOG posts listed after it |
| `dharma-*.html` (26) | `/blog/[slug]` | Reuse, rebuild the layout (done, Phase 6) | ContentPost (imported), series nav |
| `video-teachings.html` | `/videos` | Reuse, rebuild (done, Phase 5) | `Video` |
| `participate.html` | `/participate` | New (done, Phase 7) | `getPublishedEvents()` |
| `practice.html` | `/participate/practice` | New (done, Phase 5) | Static copy |
| `shedra.html` | `/participate/shedra` | New (done, Phase 5) | Static copy |
| `nyingma-summer-seminar.html` | `/participate/nyingma-summer-seminar` | New (done, Phase 5) | Static copy |
| `lineage-training.html` | `/lineage-training` | New (done, Phase 4) | Static copy; course 1 links to `/teachings/online-training` |
| `path.html` | `/path` | New (done, Phase 4) | Static copy |
| `teacher.html` | `/teachers` | Reuse, rebuild | Static copy; other `Teacher` rows listed after it |
| `rinpoche.html`, `dungse.html` | `/teachers/[slug]` (Teacher `slugJa`) | New (done, Phase 4) | `Teacher` bio; template profile copy pending decision |
| `modern-path.html` | `/lineage/modern-path` | New (done, Phase 5) | Static copy |
| `lineage.html` | `/lineage/longchen-nyingtik` | Reuse, rebuild (done, Phase 5) | JA template copy; EN approved outline v11 |
| `history.html` | `/history` | Held: copy differs, see `template-v1-copy-diff.md` | Inline content |
| `organization.html` | `/organization-info` | Held: copy differs, see `template-v1-copy-diff.md` | Inline content |
| `resources.html` (books) | `/books` | New index (done, Phase 5; `/books/[slug]` already exists) | `Book` |

## Teaching slugs

A teaching's slug is the template file stem without its `dharma-` or `link-` prefix, lowercased. For example, `dharma-2020-12-09.html` becomes `/blog/2020-12-09`, and `link-link1.html` becomes `/teachings/msbj-link/link1`. `slugEn` is set when the English translation is published.

## App routes the template doesn't cover

These routes stay live. They get the new header, footer and tokens:

- `/events` and `/events/[slug]`
- `/shop/**` and `/donate/**`
- `/contact`, `/search`
- `/privacy`, `/tokushoho`, `/bylaws`
- `/life-release`, `/prayer-requests`, `/vision`
- `/centres`, `/dharma-centers/[slug]`
- `/lineage` and its four subpages
- `/programs`, `/gatherings`, `/member-programs`

`/members/**` and `/admin/**` keep their current UI.

## Redirects (308, ja and en)

| From | To | Status |
| --- | --- | --- |
| `/teachings/dharma-article`, `/teachings/dharma-articles` (ja and en), `/en/teachings/msbj-link-en` | `/blog`, `/en/teachings/msbj-link` | Done (`next.config.ts`) |
| Old BiND URLs that point to `/teachings/dharma-article` | `/blog` directly (no redirect chain) | Done (`pg641.html`) |
| `/programs` (anchors `#in-person` etc.) | `/participate` | Open: awaiting decision |

Redirects live in `legacyRedirects` (`prisma/seed-data/legacy-content.ts`) and are applied by `next.config.ts`.

## Follow-on updates in the same PR

- `src/app/sitemap.ts`
- `generateMetadata`: canonical URL and `hreflang` for each new route
- The static page list in `src/server/search/site-search.ts`
- `docs/SITE_MAP.md`
