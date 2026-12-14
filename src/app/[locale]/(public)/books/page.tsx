import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getPublishedBooks } from "@/server/queries/books";
import { mediaCopy } from "@/content/tpl/media";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplBookGrid } from "@/components/tpl/book-grid";

// Template v1 books page (site/resources.html#books). Books are Book rows.

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: mediaCopy(locale).books.hero.titleLines.join("") };
}

export default async function BooksPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = mediaCopy(locale as Locale).books;
  const books = await getPublishedBooks();

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        <section id="books">
          <h2>{t.heading}</h2>
          <TplBookGrid locale={locale} books={books} withDescription />
        </section>
      </div>
    </div>
  );
}
