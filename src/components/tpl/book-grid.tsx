import Link from "next/link";
import type { Book } from "@prisma/client";

// Template v1 `.book-grid` (index.html, resources.html#books) from Book rows.
// EN lists only books with an English title. Titles link to /books/[slug].
export function TplBookGrid({
  locale,
  books,
  withDescription = false,
}: {
  locale: string;
  books: Book[];
  withDescription?: boolean;
}) {
  const en = locale === "en";
  const coverAlt = (title: string) =>
    en ? `Cover of "${title}"` : `『${title}』の表紙`;
  return (
    <div className="book-grid">
      {books
        .filter((b) => (en ? b.titleEn : b.titleJa))
        .map((b) => {
          const title = (en ? b.titleEn : b.titleJa) ?? "";
          const subtitle = en ? b.subtitleEn : b.subtitleJa;
          const description = en ? b.descriptionEn : b.descriptionJa;
          const slug = en ? (b.slugEn ?? b.slugJa) : b.slugJa;
          return (
            <article key={b.id}>
              {b.imageUrl && (
                <div className="cover-stage">
                  <img src={b.imageUrl} alt={coverAlt(title)} loading="lazy" />
                </div>
              )}
              <h3>
                <Link
                  className="tpl-plain-link"
                  href={`/${locale}/books/${slug}`}
                >
                  {title}
                </Link>
              </h3>
              {subtitle && <p className="book-subtitle">{subtitle}</p>}
              {withDescription && description && <p>{description}</p>}
            </article>
          );
        })}
    </div>
  );
}

export function hasVisibleBooks(locale: string, books: Book[]) {
  return books.some((b) => (locale === "en" ? b.titleEn : b.titleJa));
}
