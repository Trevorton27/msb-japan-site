import type { ContentPost } from "@prisma/client";

/**
 * Public path of a content post. Template teachings live under their format's
 * archive (dharma articles under /blog, MSBJ Link under /teachings/msbj-link);
 * other blog posts under /blog and everything else under /teachings.
 */
export function contentPostPath(
  locale: string,
  post: Pick<ContentPost, "format" | "type" | "slugJa" | "slugEn">
): string {
  const slug = locale === "en" ? (post.slugEn ?? post.slugJa) : post.slugJa;
  if (post.format === "MSBJ_LINK")
    return `/${locale}/teachings/msbj-link/${slug}`;
  if (post.format === "DHARMA_ARTICLE" || post.type === "BLOG")
    return `/${locale}/blog/${slug}`;
  return `/${locale}/teachings/${slug}`;
}
