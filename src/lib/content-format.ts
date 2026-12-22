import type { TeachingFormat } from "@prisma/client";

/** Every post has one of these formats (required by the content actions). */
export const CONTENT_FORMATS = [
  "DHARMA_ARTICLE",
  "MSBJ_LINK",
  "OTHER",
] as const satisfies readonly TeachingFormat[];

/** Formats with their own archive and article pages. */
export type ArchiveFormat = Exclude<TeachingFormat, "OTHER">;

/** True for posts outside the archive formats. Rows saved before the OTHER
 *  format existed have no format and count as OTHER. */
export function isOtherFormat(
  format: TeachingFormat | null
): format is "OTHER" | null {
  return format === null || format === "OTHER";
}

/** Prisma filter for posts outside the archive formats (OTHER, or none). */
export const OTHER_FORMAT_WHERE = {
  OR: [{ format: "OTHER" as const }, { format: null }],
};

/** News / お知らせ: blog posts outside the archive formats. */
export function isNewsPost(post: {
  type: string;
  format: TeachingFormat | null;
}): boolean {
  return post.type === "BLOG" && isOtherFormat(post.format);
}
