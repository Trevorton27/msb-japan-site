# Template v1 migration — audit

Audit of the design source and this app before the template v1 public UI migration.

- **Design source:** `Trevorton27/msb-japan-frontend-templates-v1` at `643b4c1`. It is read-only.
- **App:** this repository at `286bccd`, branch `claude/project-thread-zmgenh`.
- **Audit date:** 2026-12-14.

**Decisions already made by Trevor (2026-12-14):**

- Template v1 is the source for Japanese copy and the information architecture.
- `/en` shows a faithful English translation of the template's Japanese.
- The current fonts stay: Shippori Mincho for headings and Noto Sans JP 300 for body text.
- The branch is `claude/project-thread-zmgenh`.

These decisions are recorded in `AGENTS.md`.

## 1. Current route inventory (verified in `src/app`)

### Public pages: `src/app/[locale]/(public)/`

All public pages revalidate every 60 seconds through the layout. The table lists each page's data source and the interactive components it uses.

| Route | Data source | Interactive components |
| --- | --- | --- |
| `/` | `getPublishedEvents`, `getPublishedBooks`, `getCurrentDharmaMessage`, dictionary | `book-slider`, `newsletter-form` (this form has no server action yet) |
| `/about`, `/centres`, `/programs`, `/gatherings`, `/member-programs`, `/life-release`, `/prayer-requests`, `/start`, `/lineage` | Dictionary | — |
| `/lineage/{buddhism,tibetan-buddhism,nyingma,longchen-nyingtik}` | Dictionary + `lineage-article` | — |
| `/vision`, `/history`, `/privacy`, `/tokushoho`, `/bylaws`, `/organization-info` | Content defined inline in each page | — |
| `/teachers` | `getTeachers` | — |
| `/teachings`, `/teachings/[slug]` | `getPublishedPosts()` (all types), `getPostBySlug` | — |
| `/blog`, `/blog/[slug]` | `getPublishedPosts({ type: "BLOG" })`, `getPostBySlug` | — |
| `/videos` | `getPublishedVideos` | — |
| `/books/[slug]` | `getBookBySlug` | — |
| `/dharma-centers/[slug]` | `getCenterBySlug` | — |
| `/events` | `getPublishedEvents` (published + public only) | `event-filters`, `events-view-toggle`, `event-calendar` |
| `/events/[slug]` | `getEventBySlug` | `registration-form`, which calls `registerForEvent`; ICS download at `/api/events/[id]/calendar` |
| `/shop`, `/shop/[slug]` | `getPublishedProducts`, `getProductBySlug` | `add-to-cart-button`, which calls the `cart` actions |
| `/shop/cart` | `getCart` (cookie cart) | `cart-items`, and `checkout-form`, which starts Stripe Checkout |
| `/shop/order-confirmed` | Return page from Stripe | — |
| `/donate`, `/donate/thank-you` | Dictionary | `donation-form`, which calls `createDonation` and then Stripe Checkout |
| `/contact` | Dictionary | `contact-form`, which posts to `/api/contact` (rate-limited, sends through Brevo, stores a `ContactMessage`) |
| `/search` | `site-search.ts`: static `<main>` text plus content from the database | — |

### Members area

The `(members)` routes are `/members`, `/members/study`, `/members/study/[slug]`, `/members/events`, `/members/sangha` and `/members/account`. Their layout redirects visitors who are not signed in to `/members/sign-in`. Visitors who are signed in but lack `member.content` go to `/members/unauthorized`.

The `(members-open)` routes are `/members/sign-in` and `/members/unauthorized`.

### Admin and API

- **Admin:** 32 pages under `/admin/**`, each guarded by `requirePermission`. The admin area has its own `<html>`. See `docs/SITE_MAP.md`.
- **API:**
  - `auth/[...nextauth]`
  - `admin/assistant`
  - `contact`
  - `cron/dharma-message` (requires the `CRON_SECRET` bearer token)
  - `events/[id]/calendar`
  - `google-calendar/{auth,callback,token,events,sync/batch}`
  - `social/meta/callback`
  - `webhooks/stripe` (verifies the signature and deduplicates on `StripeEvent`)

## 2. Template page inventory (58 pages)

| Group | Pages |
| --- | --- |
| Landing (6) | `index`, `start`, `wisdom`, `participate`, `lineage-training`, `path` |
| About and lineage (8) | `about`, `history`, `organization`, `teacher`, `rinpoche`, `dungse`, `modern-path`, `lineage` |
| Participation (3) | `practice`, `shedra`, `nyingma-summer-seminar` |
| Archives (4) | `dharma-articles`, `msbj-link`, `video-teachings`, `resources` (books) |
| Topic pages (7) | `topic-{self-reflection,four-immeasurables,relationships,emptiness,mind-training,meditation-practice,refuge-teacher}` |
| Dharma articles (26) | `dharma-*` |
| MSBJ Links (4) | `link-link1`, `link-link2`, `link-20180527231452`, `link-2019-01-21` |

**Assets:** 29 images in `site/images/` and 26 article images in `site/images/dharma/`, 18 MB in total. All styling is in a single 319-line `styles.css`.

## 3. Template page to Next.js route mapping

See `docs/template-v1-route-map.md`.

## 4. Data sources for migrated pages

- **Events** (`/participate#upcoming`): `getPublishedEvents({ upcoming: true })`. This is the same query `/events` uses. It returns only published, public events, so private events never appear.
- **Teachings and topics:** need the additive schema change in §8 and an import of the 30 teachings. Today the seed holds only the index posts `dharma-article` and `msbj-link` (`prisma/seed-data/legacy-content.ts`).
- **Teachers:** the `Teacher` records, `bioJa` and `bioEn`.
- **Books:** the `Book` records (`getPublishedBooks`).
- **Centers:** `DharmaCenter`. Note that `/centres` currently renders dictionary copy, not database records.
- **Videos:** `Video` (`getPublishedVideos`).

## 5. Forms, actions and interactive features that must survive

These features are kept unchanged. Only their surroundings are restyled.

- **Registration:** `registerForEvent`, with capacity, waitlist and multiple attendees.
- **Member event registration:** `registerForMemberEvent` and `cancelMemberEventRegistration`.
- **Contact:** the contact form and `/api/contact`, with Brevo email and rate limiting.
- **Payments:** the donation form, cart actions and checkout, all through Stripe Checkout, plus the Stripe webhook.
- **Other:** sign-in through NextAuth (credentials and Google), site search, the language switcher, the staff admin link, and the ICS download.
- **Not wired yet:** the newsletter form has no server action.

## 6. Role and permission dependencies

There are 8 roles and 15 permissions, defined in `src/lib/auth/permissions.ts`. Server actions check them with `requirePermission`. The checks found in `src/server/actions`:

| Permission | Checks |
| --- | --- |
| `content.publish` | 18 |
| `users.manage` | 14 |
| `commerce.manage` | 6 |
| `social.publish` | 6 |
| `events.manage` | 5 |
| `contacts.manage` | 4 |
| `settings.manage` | 4 |
| `content.edit` | 2 |
| `content.create` | 1 |

The migration changes no grants. The new admin fields for content (topics, format and dates) use the existing `content.edit` and `content.create` checks in `createContentPost` and `updateContentPost`.

Public pages depend on auth only for the admin link and the members entry, which reads the session through `use-signed-in`.

## 7. Shared components

- **Reused as-is (logic):**
  - `registration-form`, `contact-form`, `donation-form`
  - `cart-items`, `checkout-form`, `add-to-cart-button`
  - `post-body` (sanitized HTML)
  - `language-switcher`, `site-search`, `admin-link`
- **Restyled with template tokens only:** the event list and calendar, shop, cart, donate, contact and search pages.
- **Kept but not used by the new shell:** `site-header`, `sticky-header`, `secondary-menu`, `nav-dropdown`, `mobile-nav`, `site-footer`, `fade-in`. They stay until the old shell is retired, so rollback is a one-line layout change.

## 8. Missing components and pages

**New components:**

- `TplSiteHeader` and `TplSiteFooter`
- `TplDesktopNav` and `TplMobileNav`, built on native `<details>`
- `TplHero`, `TplPageHero`, `MissionCards`, `EntryGrid`
- `PortraitGrid`, `BookGrid`, `TopicGrid`, `TeachingArchive`, `TeachingArticle`
- `EventList`, `OrganizationRecords`, `RelatedLinks`

**New routes:**

- `/participate`, with `/participate/{practice,shedra,nyingma-summer-seminar}`
- `/lineage-training`, `/path`, `/lineage/modern-path`
- `/teachers/[slug]`, `/books`
- `/teachings/topics/[topic]`, `/teachings/msbj-link` and `/teachings/msbj-link/[slug]`

**Schema change (additive only):**

- A `TeachingFormat` enum.
- `Topic` and `ContentRelatedTopic` tables.
- Nullable columns on `ContentPost`: `format`, `displayDate`, `talkDate`, `issueNumber`, `talkNumber`, `editorialNote` and `primaryTopicId`.

## 9. Regression risks

1. **Shared database.** Production and preview builds now share one Neon project, with preview branches split off through the Vercel integration. The e2e specs write data, so `tests/e2e/db-guard.ts` now refuses to run until the target host is confirmed.
2. **Global CSS.** The template's stylesheet targets bare elements (`body`, `header`, `nav`, `section`, `h1`…). Unscoped, it would restyle members and admin. Every rule must be prefixed `.tpl`.
3. **Tailwind preflight.** The template relies on the browser's default margins and paddings, which preflight removes. These must be restored inside `.tpl`.
4. **Fade-in.** The public `FadeIn` animation is not in the template and must be switched off inside `.tpl`.
5. **Navigation tests.** `navigation.spec.ts` asserts outline v11 English labels, so it will change by design. Each changed assertion goes in the PR.
6. **Migration history drift.** There is one migration folder, while `db push` is used in practice. Migration SQL must come from `prisma migrate diff` against a fresh branch.
7. **Preview side effects.** Preview branches copy production Google Calendar tokens and the Meta page token. The mock social provider is used only when `NODE_ENV=development`.
8. **Freshness.** Event and content edits take up to 60 seconds to show. Add `revalidatePath` for the new routes.

## 10. Conflicts between visual, content and functional requirements

| Conflict | Resolution |
| --- | --- |
| The template replaces outline v11 for Japanese copy | Template v1 wins for Japanese. Outline v11 still governs English and the pages the template doesn't cover (`AGENTS.md`) |
| The template has no English | `/en` shows faithful translations, logged in `docs/translations-en.md` for MSBJ |
| Template fonts and weights (system Mincho and Gothic at 600/700) vs the app's fonts | The app's fonts stay. Body weight is 300 everywhere, and line wraps differ. Both are documented as exceptions in the visual report |
| The template header has no login, store, donate, calendar, contact, search or language switch | A slim utility row above the wordmark. This is the one planned visual deviation |
| The template home page has no events or Dharma message | Both are dropped from home to match the template. `/participate` carries the events |
| The template links to the old site (`pg315.html`) for event inquiries | Open question: point it to `/contact` instead |
| Template about, history and organization copy differs from the current inline content | String-by-string diff for MSBJ before replacing |
| Template teacher bios differ from the database `Teacher.bioJa` | The database stays the source. A one-time update runs only after approval |

## Pre-existing issues (out of scope, logged)

- **Query files run as server actions.** Every file in `src/server/queries/` starts with `"use server"`. `getEventById`, `getEventDetailsById` and `getAllEventsAdmin` return registrant emails without a `requirePermission` check.
- **Two lockfiles** are committed (`pnpm-lock.yaml` and `package-lock.json`).
- **CI cannot run e2e.** The `e2e` job in `.github/workflows/ci.yml` has no credentials, so it fails on every PR.
- **The baseline already fails** lint, `tsc` and one unit test. See `docs/template-v1-functional-parity.md`.
