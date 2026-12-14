-- Template v1 migration: additive only (three nullable columns and an index).
-- Apply with: pnpm prisma db execute --config prisma/prisma.config.ts --file prisma/migrations/20261214010000_template_v1_teaching_series/migration.sql
-- Roll back with down.sql in this folder.
-- AlterTable
ALTER TABLE "content_posts" ADD COLUMN     "seriesEn" TEXT,
ADD COLUMN     "seriesJa" TEXT,
ADD COLUMN     "seriesPart" INTEGER;

-- CreateIndex
CREATE INDEX "content_posts_seriesJa_seriesPart_idx" ON "content_posts"("seriesJa", "seriesPart");

