import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ContentPost } from "@prisma/client";
import type { ArchiveFormat } from "@/lib/content-format";
import { decodeSlug } from "@/lib/slug-param";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getSeries, getTeachingBySlug } from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "./simple-page";
import { TplTeachingArticle, teachingHref } from "./teachings";

type Params = Promise<{ locale: string; slug: string }>;

export type SeriesNav = {
  title: string;
  part: number;
  total: number;
  prev?: string;
  next?: string;
};

export async function loadTeaching(params: Params, format: ArchiveFormat) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return null;
  const post = await getTeachingBySlug(decodeSlug(slug), locale, format);
  if (!post) return null;
  let series: SeriesNav | undefined;
  const seriesTitle = locale === "en" ? post.seriesEn : post.seriesJa;
  if (post.seriesJa && seriesTitle) {
    const all = await getSeries(post.seriesJa, format, locale);
    const i = all.findIndex((p) => p.id === post.id);
    if (i >= 0 && all.length > 1) {
      series = {
        title: seriesTitle,
        part: i + 1,
        total: all.length,
        prev: i > 0 ? teachingHref(locale, all[i - 1]!) : undefined,
        next:
          i < all.length - 1 ? teachingHref(locale, all[i + 1]!) : undefined,
      };
    }
  }
  return { locale, post, series };
}

export async function teachingMetadata(
  params: Params,
  format: ArchiveFormat
): Promise<Metadata> {
  const data = await loadTeaching(params, format);
  if (!data) return {};
  return {
    title:
      (data.locale === "en" ? data.post.titleEn : data.post.titleJa) ??
      undefined,
  };
}

/** Reading view shared by /blog/[slug] and /teachings/msbj-link/[slug]. */
export function TplTeachingReading({
  locale,
  post,
  label,
  back,
  series,
}: {
  locale: string;
  post: ContentPost;
  label: string;
  back: { label: string; href: string };
  series?: SeriesNav;
}) {
  const title = (locale === "en" ? post.titleEn : post.titleJa) ?? "";
  const s = teachingsCopy(locale as Locale).series;
  return (
    <div className="tpl">
      <TplPageHero hero={{ titleLines: [title], lead: label }} />
      <div className="wrap content">
        <TplTeachingArticle post={post} locale={locale} />
        {series && (
          <nav aria-label={s.aria(series.title)}>
            <p>{s.position(series.title, series.part, series.total)}</p>
            <ul className="related">
              {series.prev && (
                <li>
                  <Link className="text-link" href={series.prev}>
                    {s.prev} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              )}
              {series.next && (
                <li>
                  <Link className="text-link" href={series.next}>
                    {s.next} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        )}
        <p>
          <Link className="text-link" href={`/${locale}${back.href}`}>
            {back.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </div>
  );
}

export async function TeachingReadingPage({
  params,
  format,
}: {
  params: Params;
  format: ArchiveFormat;
}) {
  const data = await loadTeaching(params, format);
  if (!data) notFound();
  const t = teachingsCopy(data.locale as Locale);
  return (
    <TplTeachingReading
      locale={data.locale}
      post={data.post}
      label={t.formatLabel[format]}
      back={t.backToList[format]}
      series={data.series}
    />
  );
}
