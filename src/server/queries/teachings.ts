import { db } from "@/lib/db";
import { OTHER_FORMAT_WHERE, type ArchiveFormat } from "@/lib/content-format";
import type { Prisma } from "@prisma/client";

// Public reads for the template v1 teaching pages. EN returns only teachings
// with an English title and body (no JA fallback, per AGENTS.md).

type Locale = "ja" | "en";

const published = (locale: Locale): Prisma.ContentPostWhereInput => ({
  status: "PUBLISHED",
  AND: [{ OR: [{ publishedAt: { lte: new Date() } }, { publishedAt: null }] }],
  ...(locale === "en" ? { titleEn: { not: null }, bodyEn: { not: null } } : {}),
});

const order: Prisma.ContentPostOrderByWithRelationInput[] = [
  { displayDate: { sort: "desc", nulls: "last" } },
  { publishedAt: "desc" },
  { slugJa: "desc" }, // same-day ties: template order (later timestamp slugs first)
];

export async function getTopics() {
  return db.topic.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getTopicBySlug(slug: string) {
  return db.topic.findUnique({ where: { slug } });
}

/** Teachings whose primary or related topic is this one, newest first. */
export async function getTeachingsByTopic(topicId: string, locale: Locale) {
  return db.contentPost.findMany({
    where: {
      ...published(locale),
      format: { not: null },
      OR: [
        { primaryTopicId: topicId },
        { relatedTopics: { some: { topicId } } },
      ],
    },
    orderBy: order,
  });
}

export async function getTeachingsByFormat(
  format: ArchiveFormat,
  locale: Locale
) {
  return db.contentPost.findMany({
    where: { ...published(locale), format },
    orderBy: order,
  });
}

/** A published teaching of the given format; EN also accepts the JA slug. */
export async function getTeachingBySlug(
  slug: string,
  locale: Locale,
  format: ArchiveFormat
) {
  return db.contentPost.findFirst({
    where: {
      ...published(locale),
      format,
      ...(locale === "en"
        ? { OR: [{ slugEn: slug }, { slugJa: slug }] }
        : { slugJa: slug }),
    },
  });
}

/** Published posts with the OTHER format (or none, for rows saved before it). */
export async function getOtherPublishedPosts(
  locale: Locale,
  types: Prisma.ContentPostWhereInput["type"]
) {
  return db.contentPost.findMany({
    where: {
      ...(locale === "en" ? { titleEn: { not: null } } : {}),
      status: "PUBLISHED",
      ...OTHER_FORMAT_WHERE,
      type: types,
    },
    orderBy: { publishedAt: "desc" },
  });
}

/** Published announcements (News / お知らせ), newest first: BLOG posts with
 *  the OTHER format (or none, for rows saved before it). */
export async function getPublishedNews(locale: Locale, limit?: number) {
  return db.contentPost.findMany({
    where: { AND: [published(locale), { type: "BLOG" }, OTHER_FORMAT_WHERE] },
    orderBy: [
      { publishedAt: { sort: "desc", nulls: "last" } },
      { createdAt: "desc" },
      { slugJa: "asc" },
    ],
    take: limit,
  });
}

export async function getNewsBySlug(slug: string, locale: Locale) {
  return db.contentPost.findFirst({
    where: {
      AND: [
        published(locale),
        { type: "BLOG" },
        OTHER_FORMAT_WHERE,
        locale === "en"
          ? { OR: [{ slugEn: slug }, { slugJa: slug }] }
          : { slugJa: slug },
      ],
    },
  });
}

/** Published posts of a series (same seriesJa and format), in series order. */
export async function getSeries(
  seriesJa: string,
  format: ArchiveFormat,
  locale: Locale
) {
  return db.contentPost.findMany({
    where: { ...published(locale), seriesJa, format },
    orderBy: { seriesPart: "asc" },
    select: {
      id: true,
      slugJa: true,
      slugEn: true,
      format: true,
      type: true,
      seriesPart: true,
      seriesEn: true,
    },
  });
}
