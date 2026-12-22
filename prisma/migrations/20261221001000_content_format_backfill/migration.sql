-- Gives every post without a format the OTHER format, and makes OTHER the
-- default. Run AFTER the code that knows OTHER is deployed: the previous
-- Prisma client throws when it reads an enum value it does not know.
-- Apply with: pnpm prisma db execute --config prisma/prisma.config.ts --file prisma/migrations/20261221001000_content_format_backfill/migration.sql
ALTER TABLE "content_posts" ALTER COLUMN "format" SET DEFAULT 'OTHER';
UPDATE "content_posts" SET "format" = 'OTHER' WHERE "format" IS NULL;
