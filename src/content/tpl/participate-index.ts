// /participate. JA is verbatim from template v1 `site/participate.html`
// (vendor/template-v1, commit 643b4c1). EN is a translation of the JA, logged
// in docs/translations-en.md for MSBJ review.
//
// The #upcoming section is data-bound: the route passes the published
// upcoming events as `events`. With events, they replace the template's
// "no dates confirmed" paragraph; without, that paragraph shows verbatim.
// The inquiry link points to /contact instead of the old site's pg315.html
// (open question in docs/template-v1-migration-audit.md).
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { TplBlock, TplPage } from "@/components/tpl/simple-page";

type Strings = {
  title: string;
  lead: string;
  heroAlt: string;
  upcomingTitle: string;
  noDates: string;
  inquiry: string;
  experienceTitle: string;
  experience: [string, string];
  japanLink: string;
  nssLink: string;
  shedraLink: string;
  practiceTitle: string;
  practice: string;
  practiceLink: string;
  zazenLink: string;
  linkSep: string;
  onlineTitle: string;
  online: string;
  onlineLink: string;
  japanTitle: string;
  japan: string;
};

const ja: Strings = {
  title: "学びと参加",
  lead: "京都・亀岡を中心に、教えを実際に体験する。",
  heroAlt: "木々に囲まれた丘に座る僧侶たち",
  upcomingTitle: "次の開催・申込み",
  noDates:
    "現在、このページに掲載できる次回日程は確認できていません。参加をご希望の方は、日程、対象、会場、申込方法をMSB Japanにご確認ください。",
  inquiry: "開催日・申込みについて問い合わせる",
  experienceTitle: "実際に体験する",
  experience: [
    "タシ・ガチルでの月例座禅会や対面勉強会、公開法話などを通して、教えと実際の体験を結びつけます。",
    "来日法話や、ニンマ・サマー・セミナー、シェダなどの開催や参加条件をご案内します。",
  ],
  japanLink: "来日法話",
  nssLink: "ニンマ・サマー・セミナー",
  shedraLink: "シェダについて",
  practiceTitle: "瞑想と実践",
  practice: "瞑想を通して気づきを育て、日々の暮らしに生かします。",
  practiceLink: "瞑想と実践について",
  zazenLink: "月例座禅会",
  linkSep: "　",
  onlineTitle: "体系的に学ぶ",
  online:
    "オンラインで仏教の全体像を学びたい方へ、系譜オンライントレーニングをご案内します。",
  onlineLink: "系譜オンライントレーニングを見る",
  japanTitle: "来日法話",
  japan:
    "ズィガー・コントゥル・リンポチェやドゥンセ・ジャンポール・ノルブから、日本で直接教えを受ける機会です。日程や日本語通訳、参加条件は各回の案内でお知らせします。",
};

const en: Strings = {
  title: "Study and Participation",
  lead: "Experiencing the teachings in person, centered on Kameoka, Kyoto.",
  heroAlt: "Monks seated on a hill surrounded by trees",
  upcomingTitle: "Upcoming Sessions and Registration",
  noDates:
    "At present, we have not been able to confirm upcoming dates to list on this page. If you would like to take part, please check the dates, who the session is for, the venue and how to apply with MSB Japan.",
  inquiry: "Ask about dates and registration",
  experienceTitle: "Experience in Person",
  experience: [
    "Through the monthly One-Day Meditation Retreat at Tashi Gachil, in-person study groups, public dharma talks and more, we connect the teachings with actual experience.",
    "We also provide information on when teachings during visits to Japan, the Nyingma Summer Seminar, the shedra and other programs are held, and on the conditions for taking part.",
  ],
  japanLink: "Teachings During Visits to Japan",
  nssLink: "Nyingma Summer Seminar",
  shedraLink: "About the Shedra",
  practiceTitle: "Meditation and Practice",
  practice:
    "Through meditation, we cultivate awareness and bring it into daily life.",
  practiceLink: "About meditation and practice",
  zazenLink: "Monthly One-Day Meditation Retreat",
  linkSep: " ",
  onlineTitle: "Structured Learning",
  online:
    "For those who want to learn the whole picture of Buddhism online, we offer the Online Lineage Course.",
  onlineLink: "See the Online Lineage Course",
  japanTitle: "Teachings During Visits to Japan",
  japan:
    "These are opportunities to receive teachings directly, in Japan, from Dzigar Kongtrul Rinpoche and Dungse Jampal Norbu. Dates, Japanese interpretation and the conditions for taking part are given in the announcement for each session.",
};

export function participateStrings(locale: Locale): Strings {
  return locale === "en" ? en : ja;
}

export function participateCopy(locale: Locale, events: ReactNode): TplPage {
  const t = participateStrings(locale);
  const upcoming: TplBlock[] = [
    events
      ? { kind: "node", node: events }
      : { kind: "p", parts: [t.noDates], empty: true },
    { kind: "link", link: { label: t.inquiry, href: "/contact" } },
  ];
  return {
    hero: {
      titleLines: [t.title],
      lead: t.lead,
      image: {
        src: "/images/tpl/group.jpg",
        alt: t.heroAlt,
        className: "page-hero-photo--participate",
      },
    },
    sections: [
      { id: "upcoming", title: t.upcomingTitle, blocks: upcoming },
      {
        title: t.experienceTitle,
        blocks: [
          { kind: "p", parts: [t.experience[0]] },
          { kind: "p", parts: [t.experience[1]] },
          {
            kind: "related",
            links: [
              { label: t.japanLink, href: "/participate#japan" },
              {
                label: t.nssLink,
                href: "/participate/nyingma-summer-seminar",
              },
              { label: t.shedraLink, href: "/participate/shedra" },
            ],
          },
        ],
      },
      {
        title: t.practiceTitle,
        blocks: [
          { kind: "p", parts: [t.practice] },
          {
            kind: "links",
            sep: t.linkSep,
            links: [
              { label: t.practiceLink, href: "/participate/practice" },
              { label: t.zazenLink, href: "/participate/practice#zazen" },
            ],
          },
        ],
      },
      {
        id: "online",
        title: t.onlineTitle,
        blocks: [
          { kind: "p", parts: [t.online] },
          {
            kind: "link",
            link: { label: t.onlineLink, href: "/lineage-training" },
          },
        ],
      },
      {
        id: "japan",
        title: t.japanTitle,
        blocks: [{ kind: "p", parts: [t.japan] }],
      },
    ],
  };
}
