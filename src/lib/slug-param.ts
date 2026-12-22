/** A [slug] route param as stored in the database. Pages receive non-ASCII
 *  slugs percent-encoded; malformed input is returned unchanged. */
export function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}
