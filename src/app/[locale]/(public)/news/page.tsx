import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { newsCopy } from "@/content/tpl/news";
import { getPublishedNews } from "@/server/queries/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplNewsList } from "@/components/tpl/news";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isValidLocale(locale) ? { title: newsCopy(locale).title } : {};
}

export default async function NewsPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const posts = await getPublishedNews(locale);
  return (
    <div className="tpl">
      <TplPageHero hero={{ titleLines: [newsCopy(locale).title] }} />
      <div className="wrap content">
        <TplNewsList locale={locale} posts={posts} />
      </div>
    </div>
  );
}
