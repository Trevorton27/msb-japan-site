import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getOtherPublishedPosts, getTopics } from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";

// Template v1 "教えに触れる" landing (site/wisdom.html). Topics are Topic rows.
// Other published posts (legacy pages, audio, video) stay listed after the
// template sections (data-tpl-extra) and keep their /teachings/[slug] pages.

type Props = { params: Promise<{ locale: string }> };

// Legacy index posts replaced by /blog and /teachings/msbj-link.
const SUPERSEDED = new Set(["dharma-article", "msbj-link"]);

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
  const dict = await getDictionary(locale as Locale);
  const [topics, others] = await Promise.all([
    getTopics(),
    getOtherPublishedPosts(locale, {
      in: ["TEACHING", "ARTICLE", "AUDIO", "VIDEO"],
    }),
  ]);
  const href = (path: string) => `/${locale}${path}`;
  const otherPosts = others.filter((p) => !SUPERSEDED.has(p.slugJa));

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
        {otherPosts.length > 0 && (
          <section id="other" data-tpl-extra="">
            <h2>{dict.common?.teachings}</h2>
            <ul className="related">
              {otherPosts.map((p) => (
                <li key={p.id}>
                  <Link
                    href={href(
                      `/teachings/${en ? (p.slugEn ?? p.slugJa) : p.slugJa}`
                    )}
                  >
                    {en ? p.titleEn : p.titleJa}{" "}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
