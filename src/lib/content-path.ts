import type { ContentPost } from "@prisma/client";

/**
 * Public path of a content post. Template teachings live under their format's
 * archive (dharma articles under /blog, MSBJ Link under /teachings/msbj-link);
 * announcements under /news and everything else under /teachings.
 */
export function contentPostPath(
  locale: string,
  post: Pick<ContentPost, "format" | "type" | "slugJa" | "slugEn">
): string {
  const slug = locale === "en" ? (post.slugEn ?? post.slugJa) : post.slugJa;
  if (post.format === "MSBJ_LINK")
    return `/${locale}/teachings/msbj-link/${slug}`;
  if (post.format === "DHARMA_ARTICLE")
    return `/${locale}/blog/${slug}`;
  if (post.type === "BLOG") return `/${locale}/news/${slug}`;
  return `/${locale}/teachings/${slug}`;
}

// Legacy CMS pages that have been replaced by the current site structure.
// Keep old inbound URLs usable and the corresponding CMS records editable.
const LEGACY_TEACHING_REDIRECTS = [
  { ja: "vision", en: "vision-en", path: "/about#vision" },
  { ja: "msbj-ni-tsuite", en: "about-msbj", path: "/about" },
  { ja: "teikan", en: "articles-of-incorporation", path: "/bylaws" },
  { ja: "keifu", en: "lineage", path: "/lineage" },
  { ja: "katsudo", en: "activities", path: "/participate" },
  {
    ja: "online-training",
    en: "online-training-en",
    path: "/lineage-training",
  },
  {
    ja: "keifu-training-1",
    en: "lineage-training-1",
    path: "/lineage-training",
  },
  {
    ja: "keifu-training-2",
    en: "lineage-training-2",
    path: "/lineage-training",
  },
  {
    ja: "jiko-naisei-course",
    en: "self-reflection-course",
    path: "/lineage-training",
  },
  { ja: "shoseki", en: "books", path: "/books" },
  { ja: "video-howa", en: "video-teachings", path: "/videos" },
  { ja: "dharma-article", en: "dharma-articles", path: "/blog" },
  { ja: "msbj-link", en: "msbj-link-en", path: "/teachings/msbj-link" },
];

export const SUPERSEDED_TEACHING_SLUGS = LEGACY_TEACHING_REDIRECTS.map(
  (entry) => entry.ja
);

export function legacyTeachingDestination(locale: string, slug: string) {
  const entry = LEGACY_TEACHING_REDIRECTS.find(
    (item) => slug === item.ja || (locale === "en" && slug === item.en)
  );
  return entry ? `/${locale}${entry.path}` : null;
}
