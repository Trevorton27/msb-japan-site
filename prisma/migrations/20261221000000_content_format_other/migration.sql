-- Adds the OTHER content format. Additive: safe while the old code is live, as
-- long as no row uses it yet. Run BEFORE deploying the code that uses it.
-- Apply with: pnpm prisma db execute --config prisma/prisma.config.ts --file prisma/migrations/20261221000000_content_format_other/migration.sql
ALTER TYPE "TeachingFormat" ADD VALUE IF NOT EXISTS 'OTHER';
