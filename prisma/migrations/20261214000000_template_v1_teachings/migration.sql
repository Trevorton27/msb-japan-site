-- Template v1 migration: additive only (new enum, tables and nullable columns).
-- Apply with: pnpm prisma db execute --config prisma/prisma.config.ts --file prisma/migrations/20261214000000_template_v1_teachings/migration.sql
-- Roll back with down.sql in this folder.
-- CreateEnum
CREATE TYPE "TeachingFormat" AS ENUM ('DHARMA_ARTICLE', 'MSBJ_LINK');

-- AlterTable
ALTER TABLE "content_posts" ADD COLUMN     "displayDate" DATE,
ADD COLUMN     "editorialNote" TEXT,
ADD COLUMN     "format" "TeachingFormat",
ADD COLUMN     "issueNumber" INTEGER,
ADD COLUMN     "primaryTopicId" TEXT,
ADD COLUMN     "talkDate" DATE,
ADD COLUMN     "talkNumber" TEXT;

-- AlterTable
ALTER TABLE "books" ADD COLUMN     "subtitleEn" TEXT,
ADD COLUMN     "subtitleJa" TEXT;

-- CreateTable
CREATE TABLE "topics" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titleJa" TEXT NOT NULL,
    "titleEn" TEXT,
    "promptJa" TEXT,
    "promptEn" TEXT,
    "scopeJa" TEXT,
    "scopeEn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_related_topics" (
    "postId" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_related_topics_pkey" PRIMARY KEY ("postId","topicId")
);

-- CreateIndex
CREATE UNIQUE INDEX "topics_slug_key" ON "topics"("slug");

-- CreateIndex
CREATE INDEX "content_related_topics_topicId_idx" ON "content_related_topics"("topicId");

-- CreateIndex
CREATE INDEX "content_posts_primaryTopicId_idx" ON "content_posts"("primaryTopicId");

-- CreateIndex
CREATE INDEX "content_posts_format_displayDate_idx" ON "content_posts"("format", "displayDate");

-- AddForeignKey
ALTER TABLE "content_posts" ADD CONSTRAINT "content_posts_primaryTopicId_fkey" FOREIGN KEY ("primaryTopicId") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_related_topics" ADD CONSTRAINT "content_related_topics_postId_fkey" FOREIGN KEY ("postId") REFERENCES "content_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_related_topics" ADD CONSTRAINT "content_related_topics_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

