import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getTopics } from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";

// Template v1 "教えに触れる" landing (site/wisdom.html). Topics are Topic rows.

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: teachingsCopy(locale).landing.hero.titleLines.join("") };
}

export default async function TeachingsPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const en = locale === "en";
  const t = teachingsCopy(locale as Locale).landing;
  const topics = await getTopics();
  const href = (path: string) => `/${locale}${path}`;

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        <section id="text">
          <h2>{t.byTheme}</h2>
          <ul className="teaching-categories">
            {topics
              .filter((topic) => (en ? topic.titleEn : topic.titleJa))
              .map((topic) => (
                <li key={topic.id}>
                  <h3>
                    <Link href={href(`/teachings/topics/${topic.slug}`)}>
                      {en ? topic.titleEn : topic.titleJa}{" "}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </h3>
                  <p>{en ? topic.promptEn : topic.promptJa}</p>
                </li>
              ))}
          </ul>
        </section>
        <section id="formats">
          <h2>{t.byFormat}</h2>
          <ul className="teaching-categories">
            {t.formats.map((f) => (
              <li key={f.link.href} id={f.id}>
                <h3>{f.heading}</h3>
                <p>
                  <Link className="text-link" href={href(f.link.href)}>
                    {f.link.label} <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{t.relatedTitle}</h2>
          <ul className="related">
            {t.related.map((l) => (
              <li key={l.href}>
                <Link className="text-link" href={href(l.href)}>
                  {l.label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
