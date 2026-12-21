# Template v1: deployment checklist

This branch (`claude/project-thread-zmgenh`) is not merged or deployed. Every production step below needs Trevor's go-ahead, and none of it is automated.

## What the release contains

- **Schema:** two additive migrations, each with a `down.sql`. Neither drops or rewrites anything.
  1. `prisma/migrations/20261214000000_template_v1_teachings`: the `TeachingFormat` enum, the `topics` and `content_related_topics` tables, new nullable `content_posts` columns, and `books.subtitleJa`/`subtitleEn`.
  2. `prisma/migrations/20261214010000_template_v1_teaching_series`: `content_posts.seriesJa`, `seriesEn` and `seriesPart`, plus an index.
- **Data scripts:** create-only and idempotent. Each is a dry run unless given `--apply --host=<host>`, and the host must match `DATABASE_URL`.
  - `scripts/apply-template-v1-books.ts`: the 3 template books.
  - `scripts/apply-template-v1-videos.ts`: the 5 template videos.
  - `scripts/import-template-v1-teachings.ts`: 7 topics and 30 teachings. Posts are created in REVIEW; `--publish` publishes them.
- **Code:** the new public UI, routes and redirects. No auth or RBAC changes. One security-header change: `frame-src` now allows `https://www.youtube-nocookie.com` for the video embeds (`src/lib/security/headers.ts`).

The Vercel build runs only `prisma generate && next build`. It applies no migration and runs no script, so a deploy without the migrations fails at runtime on the new columns.

## 1. Preview (Neon branch)

1. Push the branch. Vercel creates a `preview/<branch>` Neon branch, a copy of production, and injects it as `DATABASE_URL`.
2. **Side effects to avoid on preview.** The branch copies production Google Calendar tokens and the Meta page token. `NODE_ENV` is `production` on preview, so:
   - creating, editing or deleting an event syncs to real Google calendars;
   - publishing a social post posts for real.

   Don't do either on preview, or clear those tokens on the preview branch first.
3. Apply both migrations to the preview branch, in order, with that branch's connection string (from the Neon console):

   ```sh
   DATABASE_URL=<preview branch url> pnpm prisma db execute --config prisma/prisma.config.ts \
     --file prisma/migrations/20261214000000_template_v1_teachings/migration.sql
   DATABASE_URL=<preview branch url> pnpm prisma db execute --config prisma/prisma.config.ts \
     --file prisma/migrations/20261214010000_template_v1_teaching_series/migration.sql
   ```

4. Run each data script as a dry run, read the output, then repeat it with `--apply --host=<preview host>`. Add `--publish` to the teachings import only once MSBJ has reviewed the posts in admin.
5. Check the preview site:
   - **Visual compare:** `APP_URL=<preview url> pnpm test:visual:compare`. Use 2 workers or fewer.
   - **E2E:** run against the preview branch only, never production. `tests/e2e/db-guard.ts` enforces this.
   - **Spot-check:** `/ja` and `/en` home, `/participate`, `/blog`, `/teachings/msbj-link`, one topic page, `/events`, `/shop`, `/donate`, `/contact`, admin content edit (the Teaching box) and admin books (subtitles).

## 2. Production (after Trevor approves)

1. Take a Neon restore point, or branch production, just before starting.
2. Apply the two migrations to production with `prisma db execute`, as in step 1.3. Both are additive, so the live site keeps working on the old code.
3. Run the three data scripts against production, dry run first, then `--apply --host=<production host>`. Publish teachings only once MSBJ has approved them.
4. Merge the PR to `main`. Vercel deploys production.
5. **Smoke test:**
   - home in both locales;
   - `/blog` and one article;
   - `/teachings/msbj-link`;
   - `/participate` lists upcoming events;
   - the old URLs `/ja/teachings/dharma-article` and `/pg641.html` redirect to `/ja/blog`;
   - `/sitemap.xml`;
   - one Stripe test-mode checkout path only if test keys are in use (no real payments);
   - admin sign-in.

## Content format OTHER / その他 (2026-12-21)

Order matters: the previous code throws when it reads a row whose format is `OTHER`.

1. Before the deploy, run `prisma/migrations/20261221000000_content_format_other/migration.sql` with `prisma db execute`. It only adds the enum value.
2. Deploy the code. It treats posts without a format as `OTHER`.
3. After the deploy is live, run `prisma/migrations/20261221001000_content_format_backfill/migration.sql`. It sets every post without a format to `OTHER` and makes that the default.

To roll the code back, first run the backfill's `down.sql`.

## 3. Rollback

- **Code:** promote the previous production deployment in Vercel. The old code ignores the new columns and tables, so the database can stay as it is.
- **Schema:** only if it really has to go, run each migration's `down.sql` in reverse order: series first, then teachings. That deletes the imported topics and the template columns' data, so take a restore point first.
- **Data:** the scripts only create rows. To undo an import, unpublish or archive those posts in admin rather than deleting them.

## Open before release

- Production `Book` rows that look like placeholders would appear on the new home page.
- Dungse's name in Japanese: ジャンポール (template) or ジャンパル (database).
- `/programs`: redirect it to `/participate`, or keep it as it is.
- The inquiry link on `/participate` goes to `/contact` instead of the old site's `pg315.html`.
- `/history` and `/organization-info`: whether to replace their copy with the template text (`docs/template-v1-copy-diff.md`).
- Whether to drop the template's `.photo-credit` source lines (visual exception 8).
- MSBJ proofreading of the English in `docs/translations-en.md` §9.
- Whether to open a PR, and when.
