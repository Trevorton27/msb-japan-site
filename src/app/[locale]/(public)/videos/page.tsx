import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getPublishedVideos } from "@/server/queries/videos";
import { mediaCopy } from "@/content/tpl/media";
import { TplPageHero } from "@/components/tpl/simple-page";

// Template v1 video teachings page (site/video-teachings.html). Videos are
// Video rows (admin: /admin/videos); EN lists only videos with an English title.

type Props = { params: Promise<{ locale: string }> };

function youtubeId(url: string): string | null {
  const m = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return m?.[1] ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: mediaCopy(locale).videos.hero.titleLines.join("") };
}

export default async function VideosPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = mediaCopy(locale as Locale).videos;
  const en = locale === "en";
  const videos = (await getPublishedVideos()).filter((v) =>
    en ? v.titleEn : v.titleJa
  );

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        {videos.map((v) => {
          const id = youtubeId(v.youtubeUrl);
          const title = (en ? v.titleEn : v.titleJa) ?? "";
          const description = en ? v.descriptionEn : v.descriptionJa;
          return (
            <section key={v.id} id={id ? `video-${id}` : undefined}>
              <h2>{title}</h2>
              {id && (
                <iframe
                  className="teaching-video"
                  src={`https://www.youtube-nocookie.com/embed/${id}`}
                  title={title}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
              {description && <p>{description}</p>}
              <p>
                <a
                  className="text-link"
                  href={
                    id ? `https://www.youtube.com/watch?v=${id}` : v.youtubeUrl
                  }
                >
                  {t.watchOnYouTube} <span aria-hidden="true">→</span>
                </a>
              </p>
            </section>
          );
        })}
        <p>
          <Link className="text-link" href={`/${locale}${t.back.href}`}>
            {t.back.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
