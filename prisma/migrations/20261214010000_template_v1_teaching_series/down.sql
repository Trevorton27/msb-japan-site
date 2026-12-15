-- Rollback for 20261214010000_template_v1_teaching_series.
-- Drops ONLY what migration.sql added (series values are lost).
DROP INDEX IF EXISTS "content_posts_seriesJa_seriesPart_idx";
ALTER TABLE "content_posts"
  DROP COLUMN IF EXISTS "seriesPart",
  DROP COLUMN IF EXISTS "seriesEn",
  DROP COLUMN IF EXISTS "seriesJa";
