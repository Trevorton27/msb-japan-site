import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { startCopy } from "@/content/tpl/start";
import { TplEntryGrid } from "@/components/tpl/entry-grid";

// Template v1 start page (site/start.html).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.startTitle,
    description: dict.metadata?.startDescription,
  };
}

export default async function StartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = startCopy(locale as Locale);

  return (
    <div className="tpl start">
      <div className="hero page-hero">
        <div className="wrap page-hero-grid">
          <div>
            <h1>{t.title}</h1>
            <p>{t.lead}</p>
          </div>
          <img
            className="page-hero-photo page-hero-photo--start"
            src="/images/tpl/welcome-flowers.jpg"
            alt={t.heroImageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wrap content">
        <section aria-labelledby="missions-heading">
          <h2 id="missions-heading">{t.missionsTitle}</h2>
          <div className="missions">
            {t.missions.map((m) => (
              <article key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="ways-to-engage">
          <h2>{t.engageTitle}</h2>
          <p>{t.engageLead}</p>
          <TplEntryGrid locale={locale} entries={t.entries} />
        </section>
        <section>
          <h2>{t.faqTitle}</h2>
          <h3>{t.faq1.q}</h3>
          <p>{t.faq1.a}</p>
          <h3>{t.faq2.q}</h3>
          <p>
            {t.faq2.beforeEvents}
            <Link href={`/${locale}/participate#upcoming`}>
              {t.faq2.eventsLink}
            </Link>
            {t.faq2.before}
            <Link href={`/${locale}/participate/practice#zazen`}>
              {t.faq2.link}
            </Link>
            {t.faq2.after}
          </p>
        </section>
      </div>
    </div>
  );
}
