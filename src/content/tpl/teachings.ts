// Teaching pages copy: /teachings (wisdom.html), /teachings/topics/[topic]
// (topic-*.html), /teachings/msbj-link (msbj-link.html), /blog
// (dharma-articles.html) and the article pages (dharma-*.html, link-*.html).
// JA is verbatim from template v1 (vendor/template-v1, commit 643b4c1). EN is
// a translation of the JA, logged in docs/translations-en.md for MSBJ review.
// Topic titles, prompts and scopes are Topic rows; teachings are ContentPosts.
import type { Locale } from "@/lib/i18n/config";
import type { TeachingFormat } from "@prisma/client";
import type { ArchiveFormat } from "@/lib/content-format";
import type { TplHero, TplLink } from "@/components/tpl/simple-page";

export type TeachingsCopy = {
  formatLabel: Record<TeachingFormat, string>;
  landing: {
    hero: TplHero;
    byTheme: string;
    byFormat: string;
    formats: { id?: string; heading: string; link: TplLink }[];
    relatedTitle: string;
    related: TplLink[];
  };
  topic: { listTitle: string; otherTopics: string; back: TplLink };
  msbjLink: { hero: TplHero; listTitle: string; intro: string; back: TplLink };
  dharma: { hero: TplHero; back: TplLink };
  backToList: Record<ArchiveFormat, TplLink>;
  series: {
    aria: (title: string) => string;
    position: (title: string, n: number, total: number) => string;
    prev: string;
    next: string;
  };
};

const ja: TeachingsCopy = {
  formatLabel: {
    DHARMA_ARTICLE: "ダルマ・アーティクル",
    MSBJ_LINK: "MSBJリンク",
    OTHER: "その他", // app addition, not in the template
  },
  landing: {
    hero: {
      titleLines: ["教えに触れる"],
      lead: "心の働きに目を向け、日々の体験を通して、いつもの物事の見方を問い直す。",
      image: {
        src: "/images/tpl/study.jpg",
        alt: "葉の間から伸びる蓮のつぼみ",
        className: "page-hero-photo--wisdom",
      },
    },
    byTheme: "テーマから探す",
    byFormat: "形式から探す",
    formats: [
      {
        heading: "記事",
        link: { label: "ダルマ・アーティクル", href: "/blog" },
      },
      {
        heading: "短編法話",
        link: { label: "MSBJリンク", href: "/teachings/msbj-link" },
      },
      {
        id: "video",
        heading: "ビデオ法話",
        link: { label: "日本語字幕付きビデオ法話", href: "/videos" },
      },
      { heading: "書籍", link: { label: "リンポチェの著書", href: "/books" } },
    ],
    relatedTitle: "関連する学びと実践",
    related: [
      { label: "月例座禅会", href: "/participate/practice#zazen" },
      { label: "シェダで古典を学ぶ", href: "/participate/shedra" },
      { label: "系譜オンライントレーニング", href: "/lineage-training" },
    ],
  },
  topic: {
    listTitle: "このテーマの教え",
    otherTopics: "ほかのテーマ",
    back: { label: "テーマから探すに戻る", href: "/teachings#text" },
  },
  msbjLink: {
    hero: {
      titleLines: ["MSBJリンク"],
      lead: "リンポチェの短編法話を日本語で読む。",
    },
    listTitle: "短編法話を読む",
    intro:
      "リンポチェの法話「パーソナルリンク」の要約を日本語に訳したシリーズです。",
    back: { label: "教えに触れるに戻る", href: "/teachings#formats" },
  },
  dharma: {
    hero: {
      titleLines: ["ダルマ・アーティクル"],
      lead: "リンポチェの法話と、MSB Japanの活動に関する記事。",
    },
    back: { label: "教えに触れるに戻る", href: "/teachings#text" },
  },
  backToList: {
    DHARMA_ARTICLE: {
      label: "ダルマ・アーティクルの一覧に戻る",
      href: "/blog",
    },
    MSBJ_LINK: {
      label: "MSBJリンクの一覧に戻る",
      href: "/teachings/msbj-link",
    },
  },
  series: {
    aria: (title) => `連載「${title}」`,
    position: (title, n, total) => `${title}（${n} / ${total}）`,
    prev: "前の記事",
    next: "次の記事",
  },
};

const en: TeachingsCopy = {
  formatLabel: {
    DHARMA_ARTICLE: "Dharma Article",
    MSBJ_LINK: "MSBJ Link",
    OTHER: "Other",
  },
  landing: {
    hero: {
      titleLines: ["Explore the Teachings"],
      lead: "Turn your attention to how the mind works and, through everyday experience, question your usual way of seeing things.",
      image: {
        src: "/images/tpl/study.jpg",
        alt: "A lotus bud rising between the leaves",
        className: "page-hero-photo--wisdom",
      },
    },
    byTheme: "Browse by Theme",
    byFormat: "Browse by Format",
    formats: [
      {
        heading: "Articles",
        link: { label: "Dharma Articles", href: "/blog" },
      },
      {
        heading: "Short Teachings",
        link: { label: "MSBJ Link", href: "/teachings/msbj-link" },
      },
      {
        id: "video",
        heading: "Video Teachings",
        link: {
          label: "Video Teachings with Japanese Subtitles",
          href: "/videos",
        },
      },
      { heading: "Books", link: { label: "Rinpoche's Books", href: "/books" } },
    ],
    relatedTitle: "Related Study and Practice",
    related: [
      {
        label: "Monthly One-Day Meditation Retreat",
        href: "/participate/practice#zazen",
      },
      { label: "Study the Classics in Shedra", href: "/participate/shedra" },
      { label: "Online Lineage Course", href: "/lineage-training" },
    ],
  },
  topic: {
    listTitle: "Teachings on This Theme",
    otherTopics: "Other Themes",
    back: { label: "Back to Browse by Theme", href: "/teachings#text" },
  },
  msbjLink: {
    hero: {
      titleLines: ["MSBJ Link"],
      lead: "Read Rinpoche's short teachings in Japanese.",
    },
    listTitle: "Read the Short Teachings",
    intro:
      "A series of Japanese translations of summaries of Rinpoche's “Personal Link” teachings.",
    back: {
      label: "Back to Explore the Teachings",
      href: "/teachings#formats",
    },
  },
  dharma: {
    hero: {
      titleLines: ["Dharma Articles"],
      lead: "Rinpoche's teachings, and articles about MSB Japan's activities.",
    },
    back: { label: "Back to Explore the Teachings", href: "/teachings#text" },
  },
  backToList: {
    DHARMA_ARTICLE: {
      label: "Back to the list of Dharma Articles",
      href: "/blog",
    },
    MSBJ_LINK: {
      label: "Back to the list of MSBJ Link teachings",
      href: "/teachings/msbj-link",
    },
  },
  series: {
    aria: (title) => `Series: “${title}”`,
    position: (title, n, total) => `${title} (${n} / ${total})`,
    prev: "Previous article",
    next: "Next article",
  },
};

export function teachingsCopy(locale: Locale): TeachingsCopy {
  return locale === "en" ? en : ja;
}

/** 2020-12-09 → "2020.12.09" (template date format), from a UTC date. */
export function teachingDate(
  d: Date | null
): { iso: string; label: string } | null {
  if (!d) return null;
  const iso = d.toISOString().slice(0, 10);
  return { iso, label: iso.replace(/-/g, ".") };
}
