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
