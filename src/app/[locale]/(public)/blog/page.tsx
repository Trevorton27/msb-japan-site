import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import {
  getOtherPublishedPosts,
  getTeachingsByFormat,
} from "@/server/queries/teachings";
import { teachingsCopy, teachingDate } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplTeachingArchive } from "@/components/tpl/teachings";

// Template v1 Dharma Articles list (site/dharma-articles.html). Blog posts
// (type BLOG, admin-written news) stay listed after it (data-tpl-extra).

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: teachingsCopy(locale).dharma.hero.titleLines.join("") };
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const en = locale === "en";
  const t = teachingsCopy(locale as Locale).dharma;
  const dict = await getDictionary(locale as Locale);
  const [articles, blogPosts] = await Promise.all([
    getTeachingsByFormat("DHARMA_ARTICLE", locale),
    getOtherPublishedPosts(locale, "BLOG"),
  ]);

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        <TplTeachingArchive locale={locale} posts={articles} thumbnails />
        {blogPosts.length > 0 && (
          <section id="news" data-tpl-extra="">
            <h2>{dict.common?.blog}</h2>
            <ul className="teaching-archive">
              {blogPosts.map((p) => {
                const d = teachingDate(p.publishedAt);
                return (
                  <li key={p.id}>
                    <article>
                      <p className="teaching-date">
                        {d && <time dateTime={d.iso}>{d.label}</time>}
                      </p>
                      <h3>
                        <Link
                          className="text-link"
                          href={`/${locale}/blog/${en ? (p.slugEn ?? p.slugJa) : p.slugJa}`}
                        >
                          {en ? p.titleEn : p.titleJa}{" "}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </h3>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <p>
          <Link className="text-link" href={`/${locale}${t.back.href}`}>
            {t.back.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
