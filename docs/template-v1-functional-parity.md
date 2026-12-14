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
| Build | `pnpm build` | Not run locally because there is no database URL in this environment. The Vercel preview build for each push, against the branch's own Neon database, serves as the build check |
| E2E | `pnpm test:e2e` | Not run yet. It needs `DATABASE_URL` pointing at a Neon branch, `E2E_DB_HOST` set to confirm that host, and the seeded test admin credentials. The database guard (`tests/e2e/db-guard.ts`) blocks any other setup |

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
