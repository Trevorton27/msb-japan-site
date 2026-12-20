import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getPublishedBooks } from "@/server/queries/books";
import { getCurrentDharmaMessage } from "@/server/queries/dharma-messages";
import { homeCopy } from "@/content/tpl/home";
import { TplEntryGrid } from "@/components/tpl/entry-grid";
import { TplBookGrid, hasVisibleBooks } from "@/components/tpl/book-grid";

// Template v1 home (site/index.html). Markup mirrors the template so its
// scoped CSS (src/styles/template-v1.css) applies unchanged. Books come from
// the Book table; the weekly dharma message is DB-driven and sits after the
// template sections (marked data-tpl-extra, hidden in the visual compare).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.title,
    description: dict.metadata?.description,
  };
}

function Arrow() {
  return <span aria-hidden="true">→</span>;
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = await getDictionary(locale as Locale);
  const t = homeCopy(locale as Locale);
  const href = (path: string) => `/${locale}${path}`;

  const [books, dharmaMessage] = await Promise.all([
    getPublishedBooks(),
    getCurrentDharmaMessage(),
  ]);
  const en = locale === "en";
  const heroLines = en
    ? t.heroLines
    : t.heroLines.flatMap((line) => line.split(/(?<=、)/));

  const quote = dharmaMessage
    ? en
      ? dharmaMessage.quoteEn
      : dharmaMessage.quoteJa
    : dict.home?.weeklyDharmaQuote;
  const attribution = dharmaMessage
    ? en
      ? dharmaMessage.attributionEn
      : dharmaMessage.attributionJa
    : dict.home?.weeklyDharmaAttribution;
  const source = dharmaMessage
    ? en
      ? dharmaMessage.sourceEn
      : dharmaMessage.sourceJa
    : null;

  return (
    <div className="tpl home">
      <div className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>
              {heroLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
            <p>{t.heroLead}</p>
            <Link href={href("/about#vision")}>{t.heroLink}</Link>
          </div>
          <img
            src="/images/tpl/rinpoche-throne.jpg"
            alt={t.heroImageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wrap content">
        <section>
          <h2>{t.missionTitle}</h2>
          <div className="missions">
            {t.missions.map((m) => (
              <article key={m.href}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
                <Link className="text-link" href={href(m.href)}>
                  {m.link} <Arrow />
                </Link>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h2>{t.teachersTitle}</h2>
          <div className="portrait-grid teacher-portraits">
            {t.teachers.map((p) => (
              <article key={p.href}>
                <img src={p.img} alt={p.alt} loading="lazy" />
                <h3>{p.name}</h3>
                <p>{p.body}</p>
                <Link className="text-link" href={href(p.href)}>
                  {p.link} <Arrow />
                </Link>
              </article>
            ))}
          </div>
          <p>
            <Link className="text-link" href={href("/participate#japan")}>
              {t.teachersLink} <Arrow />
            </Link>
          </p>
        </section>
        <section id="ways-to-engage">
          <h2>{t.engageTitle}</h2>
          <p>{t.engageLead}</p>
          <TplEntryGrid locale={locale} entries={t.entries} />
        </section>
        {hasVisibleBooks(locale, books) && (
          <section>
            <h2>{t.booksTitle}</h2>
            <TplBookGrid locale={locale} books={books} />
            <p>
              <Link className="text-link" href={href("/books")}>
                {t.booksLink} <Arrow />
              </Link>
            </p>
          </section>
        )}
        <section>
          <h2>{t.centersTitle}</h2>
          <p>{t.centersLead}</p>
          <div className="portrait-grid centers">
            {t.centers.map((c) => (
              <article key={c.name}>
                <img src={c.img} alt={c.alt} loading="lazy" />
                <h3>{c.name}</h3>
                <p>{c.body}</p>
              </article>
            ))}
          </div>
          <p>
            <Link className="text-link" href={href("/about#centers")}>
              {t.centersLink} <Arrow />
            </Link>
            {"　"}
            <Link className="text-link" href={href("/about#sangha")}>
              {t.sanghaLink} <Arrow />
            </Link>
          </p>
        </section>
        {quote && (
          <section data-tpl-extra="">
            <h2>{dict.home?.weeklyDharmaMessage}</h2>
            <figure className="vision-quote">
              <blockquote>
                <p>{quote}</p>
              </blockquote>
              {attribution && (
                <figcaption>
                  {attribution}
                  {source && <> ({source})</>}
                </figcaption>
              )}
            </figure>
          </section>
        )}
      </div>
    </div>
  );
}
