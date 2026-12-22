import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { decodeSlug } from "@/lib/slug-param";
import { getNewsBySlug } from "@/server/queries/teachings";
import { contentPostPath } from "@/lib/content-path";
import { teachingsCopy } from "@/content/tpl/teachings";
import {
  loadTeaching,
  TplTeachingReading,
} from "@/components/tpl/teaching-page";

// Dharma articles retain their existing URLs; old announcement URLs redirect.

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const teaching = await loadTeaching(params, "DHARMA_ARTICLE");
  if (teaching) return { ...teaching, kind: "article" as const };
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return null;
  const post = await getNewsBySlug(decodeSlug(slug), locale);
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
  if (data.kind === "blog") permanentRedirect(contentPostPath(data.locale, data.post));
  return (
    <TplTeachingReading
      locale={data.locale}
      post={data.post}
      label={t.formatLabel.DHARMA_ARTICLE}
      back={t.backToList.DHARMA_ARTICLE}
      series={data.series}
    />
  );
}
