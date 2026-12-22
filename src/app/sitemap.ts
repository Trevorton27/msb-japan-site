import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { db } from "@/lib/db";
import { isNewsPost, isOtherFormat } from "@/lib/content-format";
import { contentPostPath, SUPERSEDED_TEACHING_SLUGS } from "@/lib/content-path";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://msbjapan.org";

const SUPERSEDED_INDEXES = new Set(SUPERSEDED_TEACHING_SLUGS);

const staticPages = [
  "",
  "/about",
  "/centres",
  "/teachers",
  "/path",
  "/lineage-training",
  "/participate",
  "/participate/practice",
  "/participate/japan",
  "/participate/shedra",
  "/participate/nyingma-summer-seminar",
  "/lineage/modern-path",
  "/lineage",
  "/lineage/buddhism",
  "/lineage/tibetan-buddhism",
  "/lineage/nyingma",
  "/lineage/longchen-nyingtik",
  "/events",
  "/start",
  "/teachings",
  "/teachings/msbj-link",
  "/blog",
  "/news",
  "/books",
  "/videos",
  "/contact",
  "/donate",
  "/shop",
  "/privacy",
  "/tokushoho",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Static pages
  for (const page of staticPages) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${page}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "weekly" : "monthly",
        priority: page === "" ? 1.0 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}${page}`])
          ),
        },
      });
    }
  }

  // Dynamic: published public events
  const events = await db.event.findMany({
    where: { status: "PUBLISHED", visibility: "PUBLIC" },
    select: { slugJa: true, slugEn: true, updatedAt: true },
  });

  for (const event of events) {
    for (const locale of locales) {
      const slug =
        locale === "en" && event.slugEn ? event.slugEn : event.slugJa;
      entries.push({
        url: `${baseUrl}/${locale}/events/${slug}`,
        lastModified: event.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  // Dynamic: published teachings, plus template dharma articles and MSBJ
  // Link (format set), each at its canonical path. A template teaching gets
  // an EN entry only once its English title and body exist.
  const teachings = await db.contentPost.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { type: "TEACHING" },
        { type: "BLOG" },
        { format: { in: ["DHARMA_ARTICLE", "MSBJ_LINK"] } },
      ],
      AND: [
        { OR: [{ publishedAt: { lte: new Date() } }, { publishedAt: null }] },
      ],
    },
    select: {
      slugJa: true,
      slugEn: true,
      type: true,
      format: true,
      titleEn: true,
      bodyEn: true,
      updatedAt: true,
    },
  });

  for (const teaching of teachings) {
    // The old single-post indexes, now redirected to the archive pages.
    if (SUPERSEDED_INDEXES.has(teaching.slugJa)) continue;
    for (const locale of locales) {
      if (
        locale === "en" &&
        (!isOtherFormat(teaching.format) || isNewsPost(teaching)) &&
        !(teaching.titleEn && teaching.bodyEn)
      ) {
        continue;
      }
      entries.push({
        url: `${baseUrl}${contentPostPath(locale, teaching)}`,
        lastModified: teaching.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  // Dynamic: teaching topics
  const topics = await db.topic.findMany({ select: { slug: true } });
  for (const topic of topics) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}/teachings/topics/${topic.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  // Dynamic: active books
  const books = await db.book.findMany({
    where: { active: true },
    select: { slugJa: true, slugEn: true, updatedAt: true },
  });

  for (const book of books) {
    for (const locale of locales) {
      const slug = locale === "en" && book.slugEn ? book.slugEn : book.slugJa;
      entries.push({
        url: `${baseUrl}/${locale}/books/${slug}`,
        lastModified: book.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  // Dynamic: active dharma centers
  const centers = await db.dharmaCenter.findMany({
    where: { active: true },
    select: { slugJa: true, slugEn: true, updatedAt: true },
  });

  for (const center of centers) {
    for (const locale of locales) {
      const slug =
        locale === "en" && center.slugEn ? center.slugEn : center.slugJa;
      entries.push({
        url: `${baseUrl}/${locale}/dharma-centers/${slug}`,
        lastModified: center.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
