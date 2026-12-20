// Start page copy. JA is verbatim from template v1 `site/start.html`
// (vendor/template-v1, commit 643b4c1). EN is a translation of the JA, logged
// in docs/translations-en.md for MSBJ review. The entry cards reuse the home
// copy, which is identical in the template.
import type { Locale } from "@/lib/i18n/config";
import { homeCopy, type HomeCopy } from "./home";

export type StartCopy = {
  title: string;
  lead: string;
  heroImageAlt: string;
  missionsTitle: string;
  missions: { title: string; body: string }[];
  engageTitle: string;
  engageLead: string;
  entries: HomeCopy["entries"];
  faqTitle: string;
  faq1: { q: string; a: string };
  faq2: {
    q: string;
    beforeEvents: string;
    eventsLink: string;
    before: string;
    link: string;
    after: string;
  };
};

const ja: Omit<StartCopy, "engageTitle" | "engageLead" | "entries"> = {
  title: "初めての方へ",
  lead: "教えに触れる、実際に体験する、体系的に学ぶ。関心に合うところから始められます。",
  heroImageAlt: "色とりどりの花束を手にした人",
  missionsTitle: "MSB Japanの二つの使命",
  missions: [
    {
      title: "仏教の智慧を日常に。",
      body: "信仰や所属を問わず、仏教の智慧を暮らしや人との関わりに生かす機会を届けます。",
    },
    {
      title: "社会の中に生きながら、世俗を超える道を歩む。",
      body: "チベット仏教の伝承に沿って学び、実践し、在家として悟りを目指す人を支えます。",
    },
  ],
  faqTitle: "よくある質問",
  faq1: {
    q: "仏教や瞑想の経験がなくても参加できますか？",
    a: "初めての方も参加できる催しがあります。講座や行事によって対象が異なるので、各回の案内をご確認ください。",
  },
  faq2: {
    q: "参加費やオンライン参加の有無はどこで分かりますか？",
    beforeEvents: "催しごとの",
    eventsLink: "開催案内",
    before: "をご確認ください。月例座禅会については、",
    link: "座禅会の紹介",
    after: "もご覧いただけます。",
  },
};

const en: typeof ja = {
  title: "Start Here",
  lead: "Explore the teachings, experience them in person, study them systematically. You can begin wherever your interest lies.",
  heroImageAlt: "A person holding a colorful bouquet of flowers",
  missionsTitle: "MSB Japan's Two Missions",
  missions: [
    {
      title: "Buddhist wisdom in daily life.",
      body: "Regardless of faith or affiliation, we offer opportunities to bring the wisdom of Buddhism into daily life and our relationships with others.",
    },
    {
      title: "Living in society while walking a path beyond the worldly.",
      body: "We support those who study and practice in accordance with the Tibetan Buddhist lineage and aspire to awakening as lay practitioners.",
    },
  ],
  faqTitle: "Frequently Asked Questions",
  faq1: {
    q: "Can I take part without any experience of Buddhism or meditation?",
    a: "Some gatherings are open to newcomers. Who each course or event is for varies, so please check the announcement for each one.",
  },
  faq2: {
    q: "Where can I find out about fees and whether I can join online?",
    beforeEvents: "Please check the ",
    eventsLink: "announcement for each gathering",
    before:
      ". For the monthly One-Day Meditation Retreat, you can also read the ",
    link: "introduction to the One-Day Meditation Retreat",
    after: ".",
  },
};

export function startCopy(locale: Locale): StartCopy {
  const h = homeCopy(locale);
  return {
    ...(locale === "en" ? en : ja),
    engageTitle: h.engageTitle,
    engageLead: h.engageLead,
    entries: h.entries,
  };
}
