# MSB Japan Site

This is the bilingual (Japanese/English) website for Mangala Shri Bhuti Japan (MSBJ), built with Next.js 16. It has three parts:

- a public site
- a members portal
- an admin dashboard, which covers events, e-commerce, donations, content publishing, Google Calendar sync and an AI help assistant

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19
- **Language:** TypeScript (strict)
- **Database:** Neon PostgreSQL via Prisma 7 (driver adapter)
- **Auth:** NextAuth v5. Credentials and Google OAuth, with DB-backed RBAC (8 roles, 15 permissions).
- **Styling:** Tailwind CSS 4 and custom UI components (Base UI / shadcn pattern). Headings use Shippori Mincho and body text uses Noto Sans JP.
- **Payments:** Stripe Checkout (donations and shop)
- **Email:** Brevo (transactional email)
- **Calendar:** Google Calendar API sync, plus an ICS download for each event
- **AI:** Anthropic API, which powers the admin dashboard assistant
- **Analytics:** Vercel Web Analytics (read through the Vercel REST API for `/admin/analytics`)
- **Deploy:** Vercel (`hnd1` / Tokyo), auto-deployed from `main`, with a weekly cron job that publishes Dharma messages
- **Package Manager:** pnpm

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.sample .env.local
# Edit .env.local with your actual values

# Push database schema
pnpm db:push

# Seed roles, permissions, and admin user (never run against production)
pnpm db:seed

# Start dev server
pnpm dev
```

## Environment Variables

`.env.sample` lists the variables. Never commit real values.

| Group | Variables | Purpose |
|---|---|---|
| Database | `DATABASE_URL` | Neon PostgreSQL connection |
| App | `NEXT_PUBLIC_APP_URL` | Public base URL |
| Auth | `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | NextAuth config |
| Seed | `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Initial admin user |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Payments |
| Brevo | `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Transactional email |
| Google Calendar | `GOOGLE_REDIRECT_URI`, `ENCRYPTION_SECRET` | Calendar OAuth and token encryption |
| AI assistant | `ANTHROPIC_API_KEY` | Admin dashboard assistant |
| Cron | `CRON_SECRET` | Authenticates the Dharma message cron job |
| Vercel Analytics | `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Web analytics API |
| Meta | `META_APP_ID`, `META_APP_SECRET`, `NEXT_PUBLIC_META_APP_ID` | Facebook/Instagram posting |
| Sentry *(planned)* | `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring (not installed yet) |
| Turnstile *(planned)* | `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Bot protection (not installed yet) |

## Project Structure

```
src/
├── proxy.ts                  # Locale detection/redirect (Next 16 replacement for middleware)
├── app/
│   ├── [locale]/(public)/    # Public pages (ja/en): home, about, vision, history, lineage/*,
│   │                         # teachers, programs, teachings, blog, videos, books, shop, centres,
│   │                         # dharma-centers, events, donate, contact, search, legal pages, …
│   ├── [locale]/(members)/   # Members portal (auth-gated)
│   │   └── members/          # dashboard, study, events, sangha, account
│   ├── [locale]/(members-open)/members/  # sign-in, unauthorized
│   ├── admin/                # Admin dashboard (role-protected)
│   │   ├── analytics/        # Vercel Web Analytics + audit log
│   │   ├── books/ centers/ content/ dharma-messages/ videos/
│   │   ├── events/ contacts/ members/ member-announcements/ member-resources/
│   │   ├── products/ orders/ donations/
│   │   ├── redirects/ social/ settings/ users/
│   └── api/
│       ├── admin/assistant/  # Streaming AI assistant for staff
│       ├── auth/
│       ├── contact/          # POST /api/contact (Brevo)
│       ├── cron/dharma-message/
│       ├── events/[id]/calendar/  # ICS download
│       ├── google-calendar/  # OAuth, token, events, batch sync
│       ├── social/meta/callback/
│       └── webhooks/stripe/
├── components/               # ui, public, members, admin, commerce
├── lib/
│   ├── analytics/            # Vercel Analytics API client
│   ├── auth/                 # NextAuth config, RBAC, permissions
│   ├── db/                   # Prisma client
│   ├── email/                # Brevo helpers
│   ├── i18n/                 # Locale config + dictionary loader
│   ├── security/             # Rate limiting, security headers
│   ├── social/               # Social provider (Meta / mock)
│   ├── stripe/               # Donation + commerce checkout
│   └── validation/           # Zod schemas
├── server/
│   ├── actions/              # Server actions (mutations)
│   ├── queries/              # Server-side reads
│   ├── google-calendar/      # Calendar sync service
│   ├── admin-assistant/      # Assistant knowledge loader
│   └── search/               # Site search
└── dictionaries/             # ja.json, en.json
```

More documentation is in `docs/`. It covers the architecture, database, i18n, site map, members portal, admin user's manual, Google Calendar setup and the content-update plan.

## Navigation Structure

The header nav follows the 10 sections of content outline v11 (`docs/content-update/PLAN.md`):

```
├── Home
├── About Us            → Vision, Vision for Japan, Sangha, Our Centers, Support & Donations, Organization Overview
├── Lineage & Teachers  → Teachers, What is Buddhism, Tibetan Buddhism, Nyingma, Longchen Nyingtik
├── Programs            → Teachings & Retreats, In-Person, Online Lineage Course, Tsok, Compassionate Activity
├── Resources           → MSBJ Link, Dharma Articles, Video & Audio Teachings Archive
├── Store / Publications
├── Calendar
├── Donate              (header button)
├── Member Portal       (header button)
└── Contact
```

Footer: Organization Overview · Bylaws · Privacy Policy · MSB Headquarters Site (U.S.)

## i18n

The site supports Japanese (`ja`, the default) and English (`en`). Public pages are routed under `/[locale]/`. Japanese renders only on `/ja` and English only on `/en`.

Public copy is stored in one of three places:

- dictionaries (`src/dictionaries/`)
- typed inline content objects in long-form pages
- paired `*Ja`/`*En` database fields

Public copy must be copied verbatim from `docs/content-update/`. After a content change, run `node scripts/check-content-coverage.mjs`. The admin UI has its own ja/en toggle.

## Members Portal

Authenticated members can use `/{locale}/members`, which has these pages:

- **Dashboard**: upcoming events, announcements and recent resources
- **Practice & Study**: articles, PDFs, audio, video, practice texts and course materials
- **Events & Retreats**: registration for members-only (private) events, with Zoom links
- **Sangha**: community announcements
- **My Account**: profile, membership info, event registrations and Google Calendar sync

Access requires the `member.content` permission. The Administrator, Member and Stream Watcher roles have it.

## Email (Brevo)

Transactional email goes through the Brevo API (`@getbrevo/brevo`). `src/lib/email/` provides these functions:

- `sendEmail()` and `sendTemplateEmail()`
- `sendContactFormNotification()`: sends an admin notification and a locale-aware acknowledgment to the user
- `sendDonationStatusEmail()` and `sendOrderStatusEmail()`: these helpers exist but are not yet wired to the Stripe webhook

## Analytics

Vercel Web Analytics tracks page views and visitors through the `<Analytics />` component. `/admin/analytics` queries it through the Vercel REST API and also shows the audit log. The old DB-backed event tracking was removed to save Neon compute.

## Roles (RBAC)

| Role | Access |
|---|---|
| Administrator | Full access, including the members portal |
| Editor | Content management (create, edit, review, publish) |
| Translator | Content read and edit |
| Event Coordinator | Events, registrations and contacts |
| Commerce Manager | Products, orders and donations |
| Analyst | Read-only analytics, content and donations |
| Member | Members portal |
| Stream Watcher | Members portal |

## Scripts

```bash
pnpm dev                    # Start dev server (Turbopack)
pnpm build                  # prisma generate + production build
pnpm start                  # Start production server
pnpm lint                   # ESLint
pnpm format                 # Prettier format
pnpm test                   # Unit tests (Vitest)
pnpm test:e2e               # E2E tests (Playwright)
pnpm db:push                # Push schema to database
pnpm db:migrate             # Create/apply migrations
pnpm db:seed                # Seed roles, permissions, admin user
pnpm db:studio              # Open Prisma Studio
pnpm db:apply-outline-v11   # Idempotent DB content update for outline v11
```
