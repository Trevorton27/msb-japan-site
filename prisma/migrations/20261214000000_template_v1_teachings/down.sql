-- Rollback for 20261214000000_template_v1_teachings.
-- Drops ONLY what migration.sql added. It deletes topic data and the new
-- teaching columns' values; take a Neon branch snapshot before running it.
ALTER TABLE "content_related_topics" DROP CONSTRAINT IF EXISTS "content_related_topics_topicId_fkey";
ALTER TABLE "content_related_topics" DROP CONSTRAINT IF EXISTS "content_related_topics_postId_fkey";
ALTER TABLE "content_posts" DROP CONSTRAINT IF EXISTS "content_posts_primaryTopicId_fkey";
DROP INDEX IF EXISTS "content_posts_format_displayDate_idx";
DROP INDEX IF EXISTS "content_posts_primaryTopicId_idx";
DROP TABLE IF EXISTS "content_related_topics";
DROP TABLE IF EXISTS "topics";
ALTER TABLE "books" DROP COLUMN IF EXISTS "subtitleEn", DROP COLUMN IF EXISTS "subtitleJa";
ALTER TABLE "content_posts"
  DROP COLUMN IF EXISTS "talkNumber",
  DROP COLUMN IF EXISTS "talkDate",
  DROP COLUMN IF EXISTS "primaryTopicId",
  DROP COLUMN IF EXISTS "issueNumber",
  DROP COLUMN IF EXISTS "format",
  DROP COLUMN IF EXISTS "editorialNote",
  DROP COLUMN IF EXISTS "displayDate";
DROP TYPE IF EXISTS "TeachingFormat";
