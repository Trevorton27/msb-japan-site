import Link from "next/link";
import { contentPostPath } from "@/lib/content-path";
import type { ContentPost, TeachingFormat } from "@prisma/client";
import { teachingDate } from "@/content/tpl/teachings";

// Template v1 teaching lists (ul.teaching-archive) and reading pages
// (article.teaching-reading), from ContentPost rows.

/** Path of a template teaching (format set): see contentPostPath. */
export function teachingHref(
  locale: string,
  post: Pick<ContentPost, "format" | "type" | "slugJa" | "slugEn">
) {
  return contentPostPath(locale, post);
}

const title = (locale: string, p: ContentPost) =>
  (locale === "en" ? p.titleEn : p.titleJa) ?? "";

function DateLine({ post, label }: { post: ContentPost; label?: string }) {
  const d = teachingDate(post.displayDate ?? post.publishedAt);
  return (
    <p className="teaching-date">
      {label && (
        <>
          <span>{label}</span> ·{" "}
        </>
      )}
      {d && <time dateTime={d.iso}>{d.label}</time>}
    </p>
  );
}

/** dharma-articles.html (with thumbnails) and msbj-link.html lists. */
export function TplTeachingArchive({
  locale,
  posts,
  thumbnails = false,
}: {
  locale: string;
  posts: ContentPost[];
  thumbnails?: boolean;
}) {
  return (
    <ul className={thumbnails ? "teaching-archive dharma-archive" : "teaching-archive"}>
      {posts.map((p) => (
        <li key={p.id}>
          <article>
            {thumbnails && p.imageUrl && (
              <img
                className="teaching-thumb"
                src={p.imageUrl}
                alt=""
                loading="lazy"
              />
            )}
            <DateLine post={p} />
            <h2>
              <Link className="text-link" href={teachingHref(locale, p)}>
                {title(locale, p)} <span aria-hidden="true">→</span>
              </Link>
            </h2>
          </article>
        </li>
      ))}
    </ul>
  );
}

/** topic-*.html list: format label and date, h3 titles. */
export function TplTopicArchive({
  locale,
  posts,
  formatLabel,
}: {
  locale: string;
  posts: ContentPost[];
  formatLabel: Record<TeachingFormat, string>;
}) {
  return (
    <ul className="teaching-archive topic-archive">
      {posts.map((p) => (
        <li key={p.id}>
          <article>
            <DateLine
              post={p}
              label={p.format ? formatLabel[p.format] : undefined}
            />
            <h3>
              <Link className="text-link" href={teachingHref(locale, p)}>
                {title(locale, p)} <span aria-hidden="true">→</span>
              </Link>
            </h3>
          </article>
        </li>
      ))}
    </ul>
  );
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Body HTML for the reading view. Imported and legacy bodies are HTML; bodies
 *  written in the admin are plain text and become one <p> per paragraph. */
function bodyHtml(body: string): string {
  if (/^\s*</.test(body)) return body;
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

/** dharma-*.html / link-*.html reading view. The article's children mirror the
 *  template (date, photo, then the body's own elements), so it is built as one
 *  HTML string: post bodies are stored HTML (imported from the vendored
 *  template, or entered by content editors in the admin). */
export function TplTeachingArticle({
  post,
  locale,
}: {
  post: ContentPost;
  locale: string;
}) {
  const d = teachingDate(post.displayDate ?? post.publishedAt);
  const body = (locale === "en" ? post.bodyEn : post.bodyJa) ?? "";
  const html = [
    d
      ? `<p class="teaching-date"><time datetime="${d.iso}">${d.label}</time></p>`
      : "",
    post.imageUrl
      ? `<img class="teaching-article-photo" src="${escapeHtml(post.imageUrl)}" alt="" loading="lazy">`
      : "",
    bodyHtml(body),
  ].join("\n");
  return (
    <article
      className={post.format === "DHARMA_ARTICLE" ? "teaching-reading dharma-reading" : "teaching-reading"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
