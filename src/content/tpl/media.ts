// /books and /videos page copy. JA is verbatim from template v1
// `site/resources.html` and `site/video-teachings.html` (vendor/template-v1,
// commit 643b4c1). EN is a translation of the JA, logged in
// docs/translations-en.md. The books and videos themselves are DB records.
import type { Locale } from "@/lib/i18n/config";
import type { TplHero, TplLink } from "@/components/tpl/simple-page";

type MediaCopy = {
  books: { hero: TplHero; heading: string };
  videos: { hero: TplHero; watchOnYouTube: string; back: TplLink };
};

const ja: MediaCopy = {
  books: {
    hero: {
      titleLines: ["書籍"],
      lead: "関心のあるテーマから、教えの背景をたどる。",
    },
    heading: "リンポチェの著書",
  },
  videos: {
    hero: {
      titleLines: ["日本語字幕付きビデオ法話"],
      lead: "ズィガー・コントゥル・リンポチェの法話を動画で観る。",
    },
    watchOnYouTube: "YouTubeで見る",
    back: { label: "教えに触れるに戻る", href: "/teachings#video" },
  },
};

const en: MediaCopy = {
  books: {
    hero: {
      titleLines: ["Books"],
      lead: "Trace the background of the teachings, starting from the themes that interest you.",
    },
    heading: "Rinpoche's Books",
  },
  videos: {
    hero: {
      titleLines: ["Video Teachings with Japanese Subtitles"],
      lead: "Watch Dzigar Kongtrul Rinpoche's teachings on video.",
    },
    watchOnYouTube: "Watch on YouTube",
    back: { label: "Back to Explore the Teachings", href: "/teachings#video" },
  },
};

export function mediaCopy(locale: Locale): MediaCopy {
  return locale === "en" ? en : ja;
}
