# Architecture

## Overview

MSB Japan is a Next.js 16 App Router application (React 19, Turbopack) with three parts:

- a bilingual (ja/en) **public site** under `/[locale]/...`
- a **members portal** under `/[locale]/members/...`
- an **admin dashboard** under `/admin/...`, with no locale prefix

Data is stored in Neon PostgreSQL through Prisma 7, which uses the `@prisma/adapter-pg` driver adapter. The app is deployed on Vercel in region `hnd1` (Tokyo).

> Next 16 has breaking changes. Middleware lives in `src/proxy.ts` (it exports `proxy()`), and route `params` is a Promise. Check `node_modules/next/dist/docs/` before using an unfamiliar API.

## Directory Organization

- `src/proxy.ts`: detects the locale and redirects bare paths (it skips `/_next`, `/api`, `/admin` and static files).
- `src/app/`: the routes.
  - `[locale]/(public)/`: public pages.
  - `[locale]/(members)/`: the auth-gated portal.
  - `[locale]/(members-open)/`: portal sign-in and unauthorized pages.
  - `admin/`: the dashboard.
  - `api/`: auth, contact, cron, events ICS, google-calendar, admin assistant, social callback and Stripe webhook.
- `src/components/`: React components grouped by area (`ui`, `public`, `members`, `admin`, `commerce`).
- `src/lib/`: shared code.
  - `auth`, `db`, `i18n`
  - `admin-locale`
  - `email` (Brevo)
  - `stripe`
  - `social`
  - `analytics` (Vercel API)
  - `security`, `validation`, `encryption`
  - `calendar`, `fonts`
- `src/server/`: server-only code.
  - `actions/`: mutations (`"use server"`).
  - `queries/`: reads.
  - `google-calendar/`: the sync service.
  - `admin-assistant/`: assistant knowledge.
  - `search/`: site search.
- `src/dictionaries/`: UI strings in `ja.json` and `en.json`.
- `prisma/`: the schema, migrations, seeds (`seed.ts`, `seed-dummy.ts`, `seed-data/legacy-content.ts`) and one-off content scripts (`scripts/`).
- `scripts/check-content-coverage.mjs`: checks that the outline v11 copy is fully rendered.

## Server/Client Component Strategy

- Server Components are the default, for both data fetching and rendering.
- Client Components are used only for interactivity: forms, menus, filters, the cart and the assistant chat.
- Mutations go through Server Actions in `src/server/actions/`, and reads go through `src/server/queries/`.
- Input is validated with the Zod schemas in `src/lib/validation/schemas.ts`.

## Auth & RBAC

- NextAuth v5 has two providers: Credentials (email plus a bcrypt password) and Google OAuth.
- Sessions use JWTs.
- Sign-in is gated: the user must already exist and have at least one role.
- Users get Roles through the UserRole join table, and Roles get Permissions through the RolePermission join table.
- The session JWT is enriched with `roles[]` and `permissions[]`.
- All authorization is enforced on the server through `requirePermission()` and related helpers in `src/lib/auth/rbac.ts`.
- There are 8 roles: Administrator, Editor, Translator, Event Coordinator, Commerce Manager, Analyst, Member and Stream Watcher.
- There are 15 permissions; see `src/lib/auth/permissions.ts`.
- Users whose roles are all portal-only (Member, Stream Watcher) are redirected from the admin dashboard to the members portal.

## Bilingual Content Pattern

- Japanese is the default locale. Japanese renders only on `/ja` and English only on `/en`; the two languages are never mixed in one render path.
- **Dictionaries** (`src/dictionaries/{ja,en}.json`) hold nav, labels and most page copy. Their keys are kept in parity.
- **Inline typed content** (`const content = { ja, en } satisfies Record<Locale, PageContent>`) holds long-form static pages.
- **Database fields** come in pairs, `fieldJa` (required) and `fieldEn` (optional), and EN falls back to JA.
- Public routes are `/[locale]/path`. Admin routes are `/admin/path`, and the admin language is a cookie toggle (`admin-locale`).
- Public copy comes from `docs/content-update/` (outline v11) and is copied verbatim. See `AGENTS.md` and `docs/content-update/PLAN.md`.

## Integrations

| Integration | Purpose |
|---|---|
| Stripe Checkout | Donations (one-time or monthly) and shop orders. The webhook is signature-verified and made idempotent through `StripeEvent`. |
| Brevo | Transactional email (contact notifications and acknowledgments). |
| Google Calendar API | Pushes published events to the calendars of connected staff and members. Tokens are stored encrypted. |
| Anthropic API | The admin dashboard assistant (`/api/admin/assistant`). Its knowledge is built from the user's manual and the admin source. |
| Vercel Web Analytics | Page analytics, read back through the REST API for `/admin/analytics`. |
| Meta Graph API | Social posting, with a mock provider when it isn't configured. |
| Vercel Cron | Publishes the next Dharma message each week (`/api/cron/dharma-message`). |
