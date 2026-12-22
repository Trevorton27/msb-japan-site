import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { newsCopy } from "@/content/tpl/news";
import { contentPostPath } from "@/lib/content-path";
import { decodeSlug } from "@/lib/slug-param";
import { getNewsBySlug } from "@/server/queries/teachings";
import { TplTeachingReading } from "@/components/tpl/teaching-page";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return null;
  const post = await getNewsBySlug(decodeSlug(slug), locale);
  return post ? { locale, post } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  return {
    title: (data.locale === "en" ? data.post.titleEn : data.post.titleJa) ?? undefined,
    alternates: { canonical: contentPostPath(data.locale, data.post) },
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const copy = newsCopy(data.locale);
  return <TplTeachingReading locale={data.locale} post={data.post} label={copy.title} back={{ label: copy.all, href: "/news" }} />;
}
