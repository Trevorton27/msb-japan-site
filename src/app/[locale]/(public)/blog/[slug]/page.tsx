import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { decodeSlug } from "@/lib/slug-param";
import { getPostBySlug } from "@/server/queries/content";
import { teachingsCopy } from "@/content/tpl/teachings";
import {
  loadTeaching,
  TplTeachingReading,
} from "@/components/tpl/teaching-page";

// Template v1 dharma article reading page (site/dharma-*.html). Blog posts
// (type BLOG) render in the same layout.

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const teaching = await loadTeaching(params, "DHARMA_ARTICLE");
  if (teaching) return { ...teaching, kind: "article" as const };
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return null;
  const post = await getPostBySlug(decodeSlug(slug), locale);
  if (!post || post.type !== "BLOG") return null;
  return { locale, post, kind: "blog" as const };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const title = data.locale === "en" ? data.post.titleEn : data.post.titleJa;
  return { title: title ?? undefined };
}

export default async function BlogDetailPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const t = teachingsCopy(data.locale as Locale);
  const dict = await getDictionary(data.locale as Locale);
  return (
    <TplTeachingReading
      locale={data.locale}
      post={data.post}
      label={
        data.kind === "article"
          ? t.formatLabel.DHARMA_ARTICLE
          : (dict.common?.blog ?? "")
      }
      back={t.backToList.DHARMA_ARTICLE}
      series={data.kind === "article" ? data.series : undefined}
    />
  );
}
