import Link from "next/link";
import type { ContentPost } from "@prisma/client";
import type { Locale } from "@/lib/i18n/config";
import { contentPostPath } from "@/lib/content-path";
import { newsCopy } from "@/content/tpl/news";
import { teachingDate } from "@/content/tpl/teachings";

export function TplNewsList({ locale, posts }: { locale: Locale; posts: ContentPost[] }) {
  if (!posts.length) return <p>{newsCopy(locale).empty}</p>;
  return (
    <ul className="news-list">
      {posts.map((post) => {
        const date = teachingDate(post.publishedAt);
        return (
          <li key={post.id}>
            {date ? <time dateTime={date.iso}>{date.label}</time> : <span />}
            <Link className="text-link" href={contentPostPath(locale, post)}>
              {locale === "en" ? post.titleEn : post.titleJa} <span aria-hidden="true">→</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Compact recent announcements below the home hero. */
export function TplLatestNews({ locale, posts }: { locale: Locale; posts: ContentPost[] }) {
  const copy = newsCopy(locale);
  return (
    <section className="home-news" id="news" aria-label={copy.title} data-tpl-extra="">
      <span className="home-news-label">{copy.title}</span>
      <ul className="home-news-items">
        {posts.map((post) => {
          const date = teachingDate(post.publishedAt);
          return (
            <li key={post.id} className="home-news-item">
              {date && <time dateTime={date.iso}>{date.label}</time>}
              <Link href={contentPostPath(locale, post)}>
                {locale === "en" ? post.titleEn : post.titleJa}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link className="home-news-all" href={`/${locale}/news`} aria-label={copy.all}>
        {locale === "ja" ? "一覧へ" : "All News"} <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
