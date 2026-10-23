import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { EntryList, EntryRow, MetaList, NoteBlock, PageHeading } from "@/components/public/editorial";
import { getPublishedVideos } from "@/server/queries/videos";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.common.videoAudioArchive} — MSB Japan`,
    description: dict.resources.videoArchiveIntro,
  };
}

function extractYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] ?? null;
}

// Shown only while no videos are published, so the client can preview the
// layout. Remove once real videos are added in /admin/videos.
const PLACEHOLDER_CATEGORIES = ["TEACHING", "MEDITATION", "DHARMA_TALK"] as const;
const placeholderVideos = Array.from({ length: 10 }, (_, i) => ({
  id: `placeholder-${i + 1}`,
  titleJa: `サンプル動画タイトル ${i + 1}`,
  titleEn: `Sample Video Title ${i + 1}`,
  descriptionJa: "ここに動画の説明文が入ります。内容の概要を一、二行で紹介します。",
  descriptionEn:
    "A short description of the video goes here, summarizing its content in a line or two.",
  youtubeUrl: "",
  thumbnailUrl: null as string | null,
  category: PLACEHOLDER_CATEGORIES[i % PLACEHOLDER_CATEGORIES.length] as string,
}));

const categoryLabels: Record<string, Record<string, string>> = {
  ja: { TEACHING: "教え", MEDITATION: "瞑想", DHARMA_TALK: "法話" },
  en: { TEACHING: "Teaching", MEDITATION: "Meditation", DHARMA_TALK: "Dharma Talk" },
};

export default async function VideosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const publishedVideos = await getPublishedVideos();
  const isPlaceholder = publishedVideos.length === 0;
  const videos = isPlaceholder ? placeholderVideos : publishedVideos;
  const labels = categoryLabels[locale] ?? categoryLabels.en ?? {};

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.resources.videoArchiveIntro}>
        {dict.common.videoAudioArchive}
      </PageHeading>

      {isPlaceholder && (
        <NoteBlock className="mt-10">
          <p className="text-sm text-charcoal-500">
            {locale === "ja"
              ? "表示イメージ用のサンプルです。動画を公開すると置き換わります。"
              : "Sample layout preview. These will be replaced once videos are published."}
          </p>
        </NoteBlock>
      )}

      <EntryList className="mt-12">
        {videos.map((video) => {
          const title = locale === "en" && video.titleEn ? video.titleEn : video.titleJa;
          const description =
            locale === "en" && video.descriptionEn
              ? video.descriptionEn
              : video.descriptionJa;
          const youtubeId = extractYoutubeId(video.youtubeUrl);
          const thumbnail =
            video.thumbnailUrl ??
            (youtubeId
              ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
              : null);

          return (
            <EntryRow
              key={video.id}
              href={isPlaceholder ? undefined : video.youtubeUrl}
              external
              title={title}
              media={
                <div className="aspect-video bg-charcoal-200">
                  {thumbnail && (
                    <img src={thumbnail} alt={title} className="h-full w-full object-cover" />
                  )}
                </div>
              }
              meta={<MetaList items={[labels[video.category] ?? video.category]} />}
              description={description && <span className="line-clamp-2">{description}</span>}
            />
          );
        })}
      </EntryList>
    </div>
  );
}
