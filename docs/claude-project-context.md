# MSB Japan Site — Project Context

This document gives a Claude Project the context of the `msb-japan-site` codebase, so conversations can reason about it without the repo attached. Last updated 2026-12-14 (latest commit: `286bccd`, "added proposed changes from 10/22 client meeting").

---

## 1. What this is

**Mangala Shri Bhuti Japan (MSBJ)** is the Japanese sangha of Mangala Shri Bhuti, a Tibetan Buddhist organization in the Nyingma / Longchen Nyingtik lineage led by Dzigar Kongtrul Rinpoche. This repo is MSBJ's website and admin platform. It is bilingual, with Japanese (the primary language and default locale) and English. It replaces MSBJ's old site, which was built with BiND; legacy `.html` URLs redirect to the new routes.

The app has three parts:

- **Public site** (`/ja/...`, `/en/...`): home, about, vision, history, lineage and teachers, programs, resources (MSBJ Link, Dharma articles/blog, videos), store and publications, calendar of events with registration, donations, contact, site search, and legal pages (privacy, bylaws, organization info, 特定商取引法 `/tokushoho`).
- **Members portal** (`/{locale}/members/...`): a private area for practitioner members. It has a dashboard, a study resource library, member-only events with registration and Zoom links, sangha announcements, and account settings with Google Calendar sync.
- **Admin dashboard** (`/admin/...`, no locale prefix): role-based management of every piece of content and data, plus an AI assistant chat that answers staff questions about how to use the dashboard. The admin UI can be shown in Japanese or English through a cookie toggle.

**Status:** The site is deployed on Vercel from `main`. It is in iterative client-review mode: the developer meets with MSBJ, and each meeting produces a batch of copy, layout and styling changes. The approved public copy comes from a content outline ("outline v11"), which has been applied to the site. Some media (images and videos) and some translations are still outstanding; they are tracked in `docs/content-and-translations-tbd.md`.

---

## 2. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16.2 App Router with Turbopack; React 19.2 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn-pattern components on `@base-ui/react`; lucide icons; `next-themes` (dark mode in admin) |
| Fonts | Shippori Mincho for headings, Noto Sans JP (weight 300 only) for body text (`src/lib/fonts.ts`) |
| Forms | react-hook-form + Zod 4 |
| Database | Neon PostgreSQL (one DB for dev and prod), Prisma 7 with the `@prisma/adapter-pg` driver adapter |
| Auth | NextAuth v5 beta. Credentials (email + bcrypt password) and Google OAuth. JWT sessions with DB-backed RBAC |
| Payments | Stripe Checkout for donations (one-time or monthly) and shop orders, with a webhook at `/api/webhooks/stripe` |
| Email | Brevo (`@getbrevo/brevo`) for transactional email |
| Calendar | Google Calendar API (`googleapis`) to push events to each connected user's calendar; ICS download per event |
| AI | Anthropic SDK: an admin dashboard assistant on `claude-haiku-5-5` |
| Social | Meta Graph API (Facebook/Instagram), with a mock provider when it isn't configured |
| Analytics | Vercel Web Analytics (`<Analytics />`), queried through the Vercel REST API for `/admin/analytics`. DB-backed analytics was removed to save Neon compute |
| Testing | Vitest + Testing Library + jsdom (unit); Playwright (e2e) |
| Tooling | pnpm, ESLint 9, Prettier with the Tailwind plugin, `tsx` for scripts |
| Hosting | Vercel, region `hnd1` (Tokyo), auto-deploy from `main`; a Vercel cron job publishes Dharma messages weekly |

### Next.js 16 / Prisma 7 specifics

- **Read `node_modules/next/dist/docs/` before using an unfamiliar Next API.** Next 16 has breaking changes (rule from `AGENTS.md`).
- **The middleware file is `src/proxy.ts`, not `middleware.ts`**, and it exports `proxy()`. It detects the locale and redirects bare paths.
- **`params` is a Promise:** `const { locale } = await params`.
- **Prisma 7** keeps its config in `prisma/prisma.config.ts`, which has a custom env loader because `env()` doesn't auto-load `.env` files. There is no `url` in the schema datasource. The client is built with `new PrismaClient({ adapter: new PrismaPg(...) })` as a singleton in `src/lib/db/index.ts` (exported as `db`).
- `@prisma/client-runtime-utils` must stay an explicit dependency, or the Vercel build fails.
- `pnpm build` = `prisma generate && next build`; `postinstall` also runs `prisma generate`.
- The Stripe and Anthropic clients are lazy-initialized, so builds work without keys.
- Public pages are cached and the functions run in Tokyo (commit `2a8cc6a`).

---

## 3. Directory map

```
src/
├── proxy.ts                         # locale detection/redirect (skips /_next, /api, /admin, files)
├── app/
│   ├── layout.tsx, page.tsx         # root; / → /ja; Vercel <Analytics />
│   ├── robots.ts, sitemap.ts
│   ├── [locale]/layout.tsx
│   ├── [locale]/(public)/           # home, about, vision, history, organization-info, bylaws,
│   │                                # lineage (+ buddhism, tibetan-buddhism, nyingma, longchen-nyingtik),
│   │                                # teachers, programs, gatherings, member-programs, life-release,
│   │                                # prayer-requests, start, teachings(+[slug]), blog(+[slug]), videos,
│   │                                # books/[slug], shop(+[slug], cart, order-confirmed), centres,
│   │                                # dharma-centers/[slug], events(+[slug]), donate(+thank-you),
│   │                                # contact, search, privacy, tokushoho, not-found, loading
│   ├── [locale]/(members)/members/  # auth-gated: dashboard, study(+[slug]), events, sangha, account
│   ├── [locale]/(members-open)/members/  # sign-in, unauthorized (no auth gate)
│   ├── admin/                       # login, dashboard, analytics, books, centers, contacts, content,
│   │                                # dharma-messages, donations, events(+[id]/details), members,
│   │                                # member-announcements, member-resources, orders, products,
│   │                                # redirects, settings, social(compose), users, videos
│   └── api/
│       ├── auth/[...nextauth]/
│       ├── admin/assistant/         # streaming Claude chat for staff; search/ = manual search, no model
│       ├── contact/                 # contact form POST → Brevo
│       ├── cron/dharma-message/     # weekly publish (CRON_SECRET bearer)
│       ├── events/[id]/calendar/    # ICS download
│       ├── google-calendar/         # auth, callback, token, events, sync/batch
│       ├── social/meta/callback/
│       └── webhooks/stripe/
├── components/
│   ├── ui/          # button, card, dialog, dropdown-menu, input, label, password-input (show/hide),
│   │                # separator, sheet, skeleton, sonner, badge
│   ├── public/      # sticky-header, site-header, secondary-menu, nav-dropdown, mobile-nav,
│   │                # language-switcher, site-search, site-footer, fade-in, editorial,
│   │                # lineage-article, event-calendar, events-view-toggle, book-slider, forms
│   │                # (contact, donation, newsletter, registration), admin-link
│   ├── members/     # member-nav
│   ├── admin/       # admin-sidebar, admin-assistant, admin-locale-toggle, theme-toggle,
│   │                # *-form, *-filters, *-actions, google-calendar-settings, social-composer…
│   └── commerce/    # add-to-cart-button, cart-items, checkout-form
├── lib/
│   ├── auth/        # index.ts (NextAuth), permissions.ts (roles/permissions), rbac.ts
│   ├── db/          # Prisma singleton
│   ├── i18n/        # config.ts (locales), dictionaries.ts (getDictionary)
│   ├── admin-locale*.ts, admin-labels.ts, locale-utils.ts   # admin ja/en toggle (cookie)
│   ├── email/       # Brevo helpers
│   ├── stripe/      # client, donation checkout, commerce checkout
│   ├── social/      # SocialProvider interface, meta + mock providers
│   ├── analytics/vercel.ts   # Vercel Web Analytics REST client
│   ├── security/    # headers.ts (CSP/HSTS…), rate-limit.ts (in-memory)
│   ├── content/     # bio.ts, list-item.ts helpers
│   ├── encryption.ts         # encrypts stored Google OAuth tokens
│   ├── calendar.ts, donation-format.ts, fonts.ts, audit/, validation/schemas.ts, utils.ts
├── server/
│   ├── actions/     # "use server" mutations, one file per domain
│   ├── queries/     # reads, one file per domain
│   ├── google-calendar/   # googleCalendarClient, syncService, tokenManager
│   ├── admin-assistant/knowledge.ts   # picks the manual sections + admin source for each question
│   ├── admin-assistant/search.ts      # local BM25 keyword search (English words, Japanese bigrams)
│   └── search/site-search.ts          # public site search
├── dictionaries/    # ja.json, en.json (~390 keys each, kept in parity)
└── types/next-auth.d.ts

prisma/   schema.prisma, prisma.config.ts, seed.ts, seed-dummy.ts,
          seed-data/legacy-content.ts (legacy content + old-site redirects),
          scripts/apply-outline-v11.ts, migrations/
docs/     content-update/ (PLAN.md, source-outline-v11.txt, content-source.json, coverage-ignore.json),
          admin dashboard user's manual.md, MEMBERS-PORTAL.md, SITE_MAP.md, PROPOSALS.md,
          content-and-translations-tbd.md, google calendar setup.md, i18n.md, database.md,
          architecture.md, phases.md
scripts/  check-content-coverage.mjs
tests/    unit/ (lib, server, components; 12 files), e2e/ (17 Playwright specs: auth, rbac,
          navigation, events, registrations, donations, cart, orders, products, content,
          contacts, members, redirects, social, users, locale-redirect)
```

---

## 4. Core conventions

### Server/client split
- Pages are Server Components by default. Use Client Components only for interactivity.
- Mutations go in `src/server/actions/`, reads in `src/server/queries/`. Validate input with the Zod schemas in `src/lib/validation/schemas.ts`.

### Auth and RBAC
- Providers: Credentials (email/password, bcrypt hash on `User.passwordHash`) and Google OAuth. **Sign-in is gated:** a user must already exist and have at least one role, so Google sign-in cannot self-register. Admins add users at `/admin/users`, where they can also reset passwords and change roles.
- `pages.signIn` is `/admin/login`. Never link to `/api/auth/signin`; that causes a redirect loop.
- The JWT carries `roles[]` and `permissions[]`, loaded from the `UserRole` and `RolePermission` tables.
- Enforce authorization on the server: `requirePermission(PERMISSIONS.X)`, `requireAuth()`, `hasPermission()`, `hasRole()`, `getCurrentUser()` (`src/lib/auth/rbac.ts`). Log significant admin actions with `auditLog()`.
- Users who have only Member or Stream Watcher roles are redirected from the admin dashboard to the members portal.

**15 permissions:** `content.read`, `content.create`, `content.edit`, `content.review`, `content.publish`, `events.manage`, `registrations.manage`, `contacts.manage`, `donations.read`, `commerce.manage`, `social.publish`, `analytics.read`, `users.manage`, `settings.manage`, `member.content`.

**8 roles:**

| Role | Permissions |
|---|---|
| Administrator | all |
| Editor | content.read/create/edit/review/publish |
| Translator | content.read, content.edit |
| Event Coordinator | events.manage, registrations.manage, contacts.manage |
| Commerce Manager | commerce.manage, donations.read |
| Analyst | analytics.read, content.read, donations.read |
| Member | member.content |
| Stream Watcher | member.content |

`prisma/seed.ts` seeds roles, permissions and an admin user from the `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` env vars.

### i18n
- Locales are `["ja", "en"]`, with `ja` as the default. `proxy.ts` picks the locale from the `NEXT_LOCALE` cookie, then `Accept-Language`, then falls back to `ja`.
- **Japanese renders only on `/ja`, English only on `/en`.** Never put both languages in one string or render path.
- Public copy is stored in three ways:
  1. **Dictionaries** `src/dictionaries/{ja,en}.json` for nav, buttons, footer and most page copy. Every key goes in both files.
  2. **Inline typed content** inside `page.tsx`, as `const content = { ja: {...}, en: {...} } satisfies Record<Locale, PageContent>`, for long-form pages (vision, history, lineage pages, organization info).
  3. **The DB**, with paired fields such as `titleJa` (required) and `titleEn` (optional), for teachers, events, content posts, centers, books, videos, products and so on. EN falls back to JA.
- Section anchor IDs are the same in both locales, so the language switcher can keep the anchor.
- The admin UI has its own ja/en toggle (the `admin-locale` cookie with `t()` and `admin-labels.ts`). It is not URL-prefixed.

### Content rules (from `AGENTS.md`; they apply to all public copy)
- **Copy text verbatim** from `docs/content-update/content-source.json`. The `.txt` outline wins if the two disagree. Don't paraphrase, re-translate or fix grammar. Flag problems instead.
- **Never render editorial notes**: anything under `editorialNotes`, or markers such as ［EN: …］, ※, サブメニュー, 例）, （新設）/(New), → ボタン, 導入.
- **Run `node scripts/check-content-coverage.mjs` after content changes.** Lines that are deliberately not rendered go in `coverage-ignore.json` with a reason. Target: zero missing and zero partial.
- Never run `pnpm db:seed` against production. To change DB content, write a targeted, idempotent script, as `prisma/scripts/apply-outline-v11.ts` does. Prefer redirects over deleting routes.

### Database
- IDs are CUIDs. Tables are snake_case through `@@map`. Every table has `createdAt` and `updatedAt`. **Money is integer JPY.**
- Model groups:
  - **Auth/RBAC:** User, Account, Session, VerificationToken, Role, Permission, RolePermission, UserRole
  - **Events:** EventSeries, Event (with `visibility` PUBLIC|PRIVATE; private events are members-only), Venue, EventRegistration, RegistrationAttendee, MemberEventRegistration, UserGoogleCalendarEvent
  - **Content:** Teacher, ContentPost, DharmaMessage, Video, Book, DharmaCenter, MediaAsset
  - **Members:** MemberResource, MemberAnnouncement (users also have profile and sangha-membership fields)
  - **Contacts:** ContactMessage, ContactMessageNote, NewsletterSubscriber
  - **Money:** Donation (designation GENERAL | LIFE_RELEASE | DRUPCHO), Product, ProductVariant, InventoryAdjustment, Cart, CartItem, Order, OrderItem, StripeEvent
  - **Platform:** SocialAccount, SocialPost, Redirect, AuditLog, SiteSetting
- Key enums:
  - ContentStatus: DRAFT → REVIEW → APPROVED → SCHEDULED/PUBLISHED → ARCHIVED
  - ContentType: BLOG | TEACHING | ARTICLE | AUDIO | VIDEO
  - EventMode: IN_PERSON | ONLINE | HYBRID
  - PriceType: FREE | FIXED | DONATION | SLIDING_SCALE
  - ResourceType: ARTICLE | PDF | AUDIO | VIDEO | LINK | PRACTICE_TEXT | COURSE_MATERIAL | RETREAT_MATERIAL
  - VideoCategory: TEACHING | MEDITATION | DHARMA_TALK
  - OrderStatus: PENDING → PAID → PROCESSING → SHIPPED → DELIVERED (also CANCELLED, REFUNDED)

### Design
- Palette: navy (utility bar, brand text) and gold accents, light-blue CTAs, ivory/cream backgrounds. Body text is light (300), and faux-bold is disabled.
- The header is sticky and collapses on scroll, with a secondary menu, a centered logo, a working search and a localized admin link for signed-in staff.
- Sections fade in, deferred until the browser is idle to avoid hydration mismatches.
- `tests/unit/lib/public-style-guard.test.ts` guards public-style rules.

### SEO and security
- Every page has `generateMetadata` with Open Graph data, a canonical URL and `hreflang` alternates. The app also serves `sitemap.ts`, `robots.ts` and Organization JSON-LD.
- Security headers (CSP, HSTS and others) are set in `src/lib/security/headers.ts` through `next.config.ts`.
- Rate limiting is in-memory and per instance. It covers the contact form, the assistant (20 requests per minute per user) and the assistant's manual search (60 per minute).
- The Stripe webhook verifies signatures and dedupes events on `StripeEvent`.
- Google OAuth tokens are stored encrypted (`ENCRYPTION_SECRET`).

---

## 5. Public navigation (outline v11)

1. ホーム / Home → `/`: hero image with text below it and light-blue CTA buttons, a short quote, the Dharma message, events, books and centers.
2. MSBJについて / About Us → `/about`: Vision, Vision for Japan, Sangha (`/vision#…`), Our Centers (`/centres`), Support & Donations, Organization Overview.
3. 法脈 / Lineage & Teachers → `/lineage`: Teachers (`/teachers`: Dzigar Kongtrul Rinpoche, Dilgo Khyentse Rinpoche, Dungse Jampal Norbu), and the pages What is Buddhism, Tibetan Buddhism, Nyingma and Longchen Nyingtik.
4. プログラム / Programs → `/programs`, with anchors `#teachings-retreats`, `#in-person`, `#online-lineage-course`, `#tsok` and `#compassionate-activity` (the last links to `/life-release`).
5. 学習リソース / Resources: MSBJ Link (`/teachings/msbj-link`), Dharma Articles (`/blog`), and the Video & Audio archive (`/videos`, which shows a placeholder grid until videos are published).
6. ストア・出版物 / Store → `/shop`
7. スケジュール / Calendar → `/events`, with list and calendar views and filters.
8. Donate → `/donate` (header button)
9. Member Portal → `/members` (header button)
10. お問い合わせ / Contact → `/contact`

Footer: Organization Overview, Bylaws, Privacy Policy, MSB Headquarters Site (U.S.).
Still routed but not in the main nav: `/start`, `/gatherings`, `/member-programs`, `/prayer-requests`, `/history`, `/teachings`.

---

## 6. Feature flows

**Events.** Public events can be filtered and shown in a list or calendar view. Registration takes several attendees, tracks capacity and puts registrants on a waitlist once the event is full. Each event has an ICS download. PRIVATE events appear only in the members portal; members register through `MemberEventRegistration`, and admins manage those registrations on the event edit page. Recurring events are supported through EventSeries. DB times are treated as JST wall-clock times.

**Google Calendar sync.** Admins and event coordinators connect from `/admin/settings`, and members connect from `/members/account`. Connecting runs an initial batch sync. After that, creating, updating, unpublishing or deleting a published event pushes the change to every connected calendar. Sync is non-blocking. On disconnect the user can choose to remove the synced events.

**Dharma messages.** Admins queue messages at `/admin/dharma-messages`. A Vercel cron job (`0 15 * * 0`, which is Monday 00:00 JST) publishes the next one in `sortOrder`. The home page shows the current message, with a fallback.

**Content and editorial.** Content posts move through Draft → Review → Approved → Scheduled/Published → Archived, with each transition gated by a `content.*` permission. Posts can link to a teacher and carry audio or video URLs. Books, videos and dharma centers each have their own admin CRUD.

**Members portal.** The `(members)` layout redirects visitors without a session to `/members/sign-in`, and users without `member.content` to `/members/unauthorized`. The portal has a dashboard, a resource library, member events, sangha announcements and an account page (profile, membership info, registrations, calendar sync). Admins manage members, resources and announcements.

**Donations.** Donors give one-time or monthly (as a Stripe subscription), with a designation of general, life release or drupcho. The app creates a PENDING donation, then sends the donor to Stripe Checkout. The webhook marks it COMPLETED, FAILED or REFUNDED, and `subscription.deleted` turns off recurring.

**Commerce.** Products have variants and an inventory log. The cart is cookie-based and lasts 30 days. Checkout creates an Order and a Stripe session. The webhook marks the order PAID, decrements stock and clears the cart; it also handles expired (→ CANCELLED) and refunded sessions. Admins then move orders through PROCESSING → SHIPPED → DELIVERED.

**Contact and email.** `/api/contact` sends an admin notification and a locale-aware acknowledgment to the sender through Brevo. `src/lib/email` also has donation and order status helpers.

**Site search.** `/search` covers static pages (by indexing the rendered `<main>` text) and DB content: teachings, events, books, videos and products.

**Admin assistant.** A chat widget in the admin layout. It works search-first, to keep model calls down:
1. Each question first goes to `/api/admin/assistant/search`, which searches `docs/admin dashboard user's manual.md` locally (no model call) and returns up to 3 matching sections. The widget shows them with an "Ask the assistant" button.
2. Only when staff press that button, or nothing in the manual matches, does the widget call `/api/admin/assistant`, which streams an answer from `claude-haiku-5-5`.
3. That call doesn't send everything. It sends a fixed, cached block (instructions, the manual outline, `admin-labels.ts`, `permissions.ts`), plus the up-to-5 manual sections and up-to-4 admin source files that best match the last two questions (`src/server/admin-assistant/knowledge.ts`). That's about 10–17K tokens, compared with roughly 100K when the whole manual and admin source were sent.

The manual is in English, so Japanese questions are expanded with the English names of the dashboard terms they contain: the admin label table plus a small glossary in `search.ts`. Search quality is checked by `tests/unit/server/admin-assistant-search.test.ts` against the real manual. The files read at runtime must be listed in `outputFileTracingIncludes` in `next.config.ts`. The chat needs `ANTHROPIC_API_KEY` (the manual search doesn't), and both are available only to staff (non-portal) roles.

**Redirects.** Admin-managed redirects (the `Redirect` table) support loop detection and CSV import. Old BiND `.html` URLs are redirected permanently in `next.config.ts` from `prisma/seed-data/legacy-content.ts`.

**Social.** The `SocialProvider` interface is backed by Meta, or by a mock provider when `META_APP_ID` is unset. Meta OAuth stores a page token. The composer can prefill a post from a published ContentPost.

**Analytics.** `/admin/analytics` shows Vercel Web Analytics data (through the API) and the audit log.

---

## 7. Commands and environment

```bash
pnpm dev                 # http://localhost:3000 → /ja
pnpm build | start
pnpm lint | format | format:check
pnpm tsc --noEmit
pnpm test | test:watch   # Vitest
pnpm test:e2e            # Playwright
pnpm db:generate | db:migrate | db:push | db:seed | db:studio
pnpm db:apply-outline-v11   # idempotent DB content update for outline v11
node scripts/check-content-coverage.mjs [--section <id>]
```

Setup: `pnpm install`, then `cp .env.sample .env.local` and fill it in, then `pnpm db:push`, then `pnpm db:seed`, then `pnpm dev`.

**Env vars (names only; secrets live in `.env.local` or Vercel, never in the repo):**

| Group | Variables |
|---|---|
| Database | `DATABASE_URL` |
| App | `NEXT_PUBLIC_APP_URL` |
| Auth | `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` |
| Seed admin | `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` |
| Brevo | `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` |
| Vercel Analytics API | `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` |
| Google Calendar | `GOOGLE_REDIRECT_URI`, `ENCRYPTION_SECRET` (uses the same Google client as auth) |
| AI assistant | `ANTHROPIC_API_KEY` |
| Cron | `CRON_SECRET` |
| Meta | `META_APP_ID`, `META_APP_SECRET`, `NEXT_PUBLIC_META_APP_ID` |
| Planned, not yet used in code | `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` |

---

## 8. Open work and known gaps

- **Content:** some images and videos are still missing, and some content needs review (`docs/content-and-translations-tbd.md`). The Nyingma EN text is a new translation that needs native review. Guided meditations have no content yet. Members-portal resources and announcements are empty.
- **Newsletter:** the form has no server action (`components/public/newsletter-form.tsx` TODO).
- **Email:** registration confirmations are not sent. The donation and order status email helpers exist but are not called from the webhook.
- **Not installed:** Sentry and Cloudflare Turnstile.
- **Rate limiter:** it is in-memory, so it does not hold across Vercel instances. It should move to a shared store.
- **Proposals awaiting client decision** (`docs/PROPOSALS.md`): YouTube auto-fill for videos, and a public iCal feed (`/api/calendar/feed.ics`) plus an optional per-member feed.

---

## 9. Guidance for assistants

- Use Next 16, React 19 and Prisma 7 patterns (`proxy.ts`, awaited `params`, the driver-adapter client). Check the bundled Next docs when unsure.
- Build new features in the existing layers: a Zod schema, then a server action or query with `requirePermission`, then a Server Component page, then a small client component only where needed.
- Keep JA and EN strictly separate. Add every new UI string to both dictionaries. New DB content uses `xxxJa` (required) and `xxxEn` (optional).
- Copy client-supplied copy verbatim, and never render editorial notes. Run the coverage check after content changes.
- Store money as integer JPY.
- Keep webhook handlers idempotent and signature-verified.
- Never commit secrets. Never seed production. Ask before deleting routes or data, and prefer redirects.
- When admin features change, update `docs/admin dashboard user's manual.md` so the admin assistant stays accurate. Keep its `##`/`###`/`####` headings descriptive: the manual search splits on them and weights heading words. If staff often ask a Japanese term the search misses, add it to the glossary in `src/server/admin-assistant/search.ts`. Add any new source path it reads to `outputFileTracingIncludes`.
- Gates before committing: `pnpm lint`, `pnpm tsc --noEmit`, `pnpm test`, and `pnpm test:e2e` for nav and flow changes.
