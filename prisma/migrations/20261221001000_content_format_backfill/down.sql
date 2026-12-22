-- Rollback for 20261221001000_content_format_backfill. Run it BEFORE rolling
-- the code back to a version without OTHER.
ALTER TABLE "content_posts" ALTER COLUMN "format" DROP DEFAULT;
UPDATE "content_posts" SET "format" = NULL WHERE "format" = 'OTHER';
