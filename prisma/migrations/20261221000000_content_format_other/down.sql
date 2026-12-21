-- PostgreSQL cannot drop an enum value. After running down.sql of
-- 20261221001000_content_format_backfill the value is unused and harmless, so
-- there is nothing to undo here.
SELECT 1;
