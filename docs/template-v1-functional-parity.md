# Template v1 migration — functional parity

This file records the test baseline taken before any migration code changed. After each phase, the same checks run again and the results go under "Phase results".

**The rule:** a check that passed at baseline must still pass. A check that already failed at baseline is listed below as pre-existing. It is not counted as a regression, and it is not fixed as part of the migration unless that work is approved separately.

## Baseline

Taken on 2026-12-14 at commit `286bccd`, plus the `AGENTS.md` edits. Run locally with pnpm 10.28 and Node 22.

| Check | Command | Result |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | Pass |
| Lint | `pnpm lint` | **Fail, pre-existing:** 16 errors and 13 warnings across 17 files |
| Types | `pnpm tsc --noEmit` | **Fail, pre-existing:** 20 errors, all in `tests/e2e/members.spec.ts` (14) and `tests/e2e/rbac.spec.ts` (6) |
| Unit | `pnpm test` | **1 failed, 68 passed** (12 files). Pre-existing failure: `rbac.test.ts › defines 7 roles` expects 7 roles but finds 8 since Stream Watcher was added. The test is stale; the code is correct |
| Content coverage | `node scripts/check-content-coverage.mjs` | Pass: every source line covered |
| Build | `pnpm build` | Pass in 49 s, against a throwaway local Postgres 16 that was seeded with `prisma/seed.ts` |
| E2E | `pnpm test:e2e` (3 workers) | **57 passed, 11 failed, 19 skipped** (87 tests), on the same local database. All 11 failures are pre-existing, listed below |

Pre-existing e2e failures. The environment had no Stripe keys, no Brevo key and no member test user.

| Spec | Failing tests | Cause |
| --- | --- | --- |
| `navigation.spec.ts` | 14.7–14.10, 14.12c (mobile nav) | Mobile hamburger and language-switcher selectors don't match the current header |
| `members.spec.ts` | M-2 to M-5 | Strict-mode violation: two "sign in" buttons on the page. M-3 to M-5 also need a member test user |
| `donations.spec.ts` | 9.6 | Strict-mode violation: two elements match /month\|recurring/ |
| `products.spec.ts` | 6.8 | The delete button timed out, probably a confirm dialog |

**Local test database recipe.** This is how the baseline above was produced. Run:

```bash
/usr/lib/postgresql/16/bin/initdb -D /tmp/pgdata
/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pgdata start
createdb msbj_local
```

Then write a `.env.local` containing:

- `DATABASE_URL=postgresql://postgres@localhost:5432/msbj_local`
- `E2E_DB_HOST=localhost`
- `AUTH_SECRET`, `AUTH_TRUST_HOST=true`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
- `ENCRYPTION_SECRET`

Finally, load the schema and seed:

```bash
pnpm prisma db push --config prisma/prisma.config.ts
pnpm tsx prisma/seed.ts   # run with .env.local exported
```

Never point this recipe at Neon production.

Pre-existing lint errors by area:

- **Admin:** `google-calendar-settings`, `theme-toggle`, `video-form`, `users/[id]`
- **Members:** `events`, `study`
- **Public pages:** `books/[slug]`, `centres`, `dharma-centers/[slug]`, `page`, `shop`, `shop/[slug]`, `teachers`, `videos`
- **Public components:** `book-slider`, `event-calendar`, `site-header`
- **Commerce:** `cart-items`
- **E2E specs:** `fixtures.ts`, `rbac.spec.ts`, `users.spec.ts`

Most of these are unused variables, plus four React-compiler and rules-of-hooks errors.

**Merge gate.** Lint and types stay red through the migration only for these pre-existing errors. New code must add no errors: run `pnpm eslint <changed files>` and compare the `tsc` count against 20.

## Phase results

| Phase | Lint (changed files) | `tsc` errors | Unit | Coverage | E2E | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| e2e database guard | Clean | 20 (no change) | +5 passing (`e2e-db-guard.test.ts`) | Pass | Guard verified: it refuses when `DATABASE_URL` is unset | — |
| Phase 2: design layer | Clean | 20 | +3 passing (`template-css-scope.test.ts`) | Pass | Not rerun (no page uses `.tpl` yet) | Build passes |
| Phase 3: public shell | Clean | 20 | 76/77 (the same pre-existing failure) | Pass | **59 passed, 5 failed, 23 skipped** | All 5 failures are pre-existing (donations 9.6, members M-2 to M-5). The outline v11 navigation tests 14.4–14.10 were rewritten for the template header and now pass, including the mobile tests that failed at baseline. 14.12c now passes too |

## Phase 6a: additive schema (2026-12-14)

Migration `prisma/migrations/20261214000000_template_v1_teachings/` adds the `TeachingFormat` enum, the `topics` and `content_related_topics` tables, seven nullable `content_posts` columns (`format`, `displayDate`, `talkDate`, `issueNumber`, `talkNumber`, `editorialNote`, `primaryTopicId`) and `books.subtitleJa` / `subtitleEn`. Nothing is dropped, renamed or made NOT NULL on existing tables.

- Generated with `prisma migrate diff` from the previous schema; applied with `prisma db execute`, never `migrate deploy` (prod is managed with `db push` and has no migration history).
- Verified on the local DB: apply, `down.sql`, re-apply, then `migrate diff --from-config-datasource` reports an empty migration.
- Production: apply only after Trevor approves, on a Neon branch first, after a snapshot.
- Gates: `tsc` 20 errors (unchanged baseline), unit 76/77 (same pre-existing failure).
