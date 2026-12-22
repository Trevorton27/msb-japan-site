// /participate/* static pages. JA is verbatim from template v1
// `site/practice.html`, `shedra.html` and `nyingma-summer-seminar.html`
// (vendor/template-v1, commit 643b4c1). EN is a translation of the JA, logged
// in docs/translations-en.md for MSBJ review.
import type { TplPageCopy } from "@/components/tpl/static-route";

const TEACHING_IMG = "/images/tpl/teaching.jpg";

export const practiceCopy: TplPageCopy = {
  ja: {
    hero: {
      titleLines: ["瞑想と実践"],
      lead: "一時的な安らぎから、条件付けられない自由へ。",
      image: {
        src: TEACHING_IMG,
        alt: "雲間から差す光が海面に映る風景",
        className: "page-hero-photo--practice",
      },
    },
    sections: [
      {
        title: "瞑想を日々の暮らしに生かす",
        blocks: [
          {
            kind: "p",
            parts: [
              "瞑想では、心に浮かぶ思いや感情に気づき、その動きを見つめます。穏やかさや特別な体験が訪れても、それを追い求めず、心に起こることをありのままに見つめます。",
            ],
          },
          {
            kind: "p",
            parts: [
              "その気づきは、日々の暮らしで、喜びを追い求めたり、苦しみを遠ざけようとしたりする心の習慣を見つめ、とらわれを手放す支えになります。こうした実践を通して、心と物事の本性を、自らの体験の中で見いだしていきます。",
            ],
          },
        ],
      },
      {
        id: "zazen",
        title: "タシ・ガチルの月例座禅会",
        blocks: [
          {
            kind: "p",
            parts: [
              "京都・亀岡のタシ・ガチルで、月に一度、一日座禅会を開いています。瞑想や座禅に関心のある方はどなたでも、1セッションから参加できます。",
            ],
          },
          {
            kind: "related",
            links: [
              {
                label: "次回の開催・申込みについて",
                href: "/participate#upcoming",
              },
              { label: "会場について", href: "/about#centers" },
            ],
          },
        ],
      },
    ],
  },
  en: {
    hero: {
      titleLines: ["Meditation and Practice"],
      lead: "From temporary relief to unconditioned freedom.",
      image: {
        src: TEACHING_IMG,
        alt: "Light breaking through the clouds, reflected on the surface of the sea",
        className: "page-hero-photo--practice",
      },
    },
    sections: [
      {
        title: "Bringing meditation into daily life",
        blocks: [
          {
            kind: "p",
            parts: [
              "In meditation, we notice the thoughts and emotions that arise in the mind and watch how they move. Even when calm or special experiences come, we do not chase after them; we simply look at whatever arises in the mind, just as it is.",
            ],
          },
          {
            kind: "p",
            parts: [
              "That awareness helps us, in daily life, to look at the mind's habits of chasing after pleasure and pushing away suffering, and to let go of our fixations. Through this practice, we come to discover the nature of mind and of things within our own experience.",
            ],
          },
        ],
      },
      {
        id: "zazen",
        title: "Monthly One-Day Meditation Retreat at Tashi Gachil",
        blocks: [
          {
            kind: "p",
            parts: [
              "Once a month, we hold a One-Day Meditation Retreat at Tashi Gachil in Kameoka, Kyoto. Anyone interested in meditation or zazen is welcome, and you can join for as little as one session.",
            ],
          },
          {
            kind: "related",
            links: [
              {
                label: "Next session and registration",
                href: "/participate#upcoming",
              },
              { label: "About the venue", href: "/about#centers" },
            ],
          },
        ],
      },
    ],
  },
};

export const shedraCopy: TplPageCopy = {
  ja: {
    hero: {
      titleLines: ["シェダ"],
      lead: "現代に生きる教えを、その源流から学ぶ。",
      image: {
        src: "/images/tpl/annual.jpg",
        alt: "法話の席に座るズィガー・コントゥル・リンポチェ",
        className: "page-hero-photo--shedra",
      },
    },
    sections: [
      {
        id: "shedra",
        title: "仏教の古典に基づく毎年の学び",
        blocks: [
          {
            kind: "p",
            parts: [
              "毎年のシェダでは、仏教の古典に基づき、教えの思想的・哲学的な根幹を体系的に学びます。現代に即した教えの背景に触れることで、理解を深め、瞑想と実践の土台を築きます。",
            ],
          },
          {
            kind: "p",
            parts: [
              "日本でのシェダでは、リンポチェの法話を映像で視聴し、日本語の同時通訳を聞きながら学びます。参加はサンガ（僧伽）のメンバーに限ります。",
            ],
          },
        ],
      },
      {
        title: "関連ページ",
        blocks: [
          {
            kind: "related",
            plain: true,
            links: [
              { label: "導師と伝承", href: "/teachers" },
              { label: "学びと参加", href: "/participate" },
            ],
          },
        ],
      },
    ],
  },
  en: {
    hero: {
      titleLines: ["Shedra"],
      lead: "Studying teachings that live in the present day, from their source.",
      image: {
        src: "/images/tpl/annual.jpg",
        alt: "Dzigar Kongtrul Rinpoche seated to give a teaching",
        className: "page-hero-photo--shedra",
      },
    },
    sections: [
      {
        id: "shedra",
        title: "Annual study based on the classical Buddhist texts",
        blocks: [
          {
            kind: "p",
            parts: [
              "In the annual shedra, we study the intellectual and philosophical core of the teachings systematically, on the basis of the classical Buddhist texts. Encountering the background of teachings presented for modern times deepens our understanding and builds a foundation for meditation and practice.",
            ],
          },
          {
            kind: "p",
            parts: [
              "In the shedra in Japan, we study by watching video of Rinpoche's teachings with simultaneous Japanese interpretation. Participation is limited to members of the sangha.",
            ],
          },
        ],
      },
      {
        title: "Related Pages",
        blocks: [
          {
            kind: "related",
            plain: true,
            links: [
              { label: "Teachers and Lineage", href: "/teachers" },
              { label: "Study and Participation", href: "/participate" },
            ],
          },
        ],
      },
    ],
  },
};

const NSS_URL = "https://mangalashribhuti.org/event/nyingma-summer-seminar/";

export const nyingmaSummerSeminarCopy: TplPageCopy = {
  ja: {
    hero: {
      titleLines: ["ニンマ・サマー・セミナー"],
      lead: "チベット仏教の三乗を学ぶ、夏の修学プログラム。",
      image: { src: "/images/tpl/retreat.jpg", alt: "山あいに広がる緑の風景" },
    },
    sections: [
      {
        title: "ニンマ・サマー・セミナーとは",
        blocks: [
          {
            kind: "p",
            parts: [
              "米国のマンガラ・シュリ・ブティが毎年夏に開く、学びと実践の主要なプログラムです。四聖諦などの基礎から、大乗、金剛乗へと、チベット仏教の三乗を通して仏道の全体像を学びます。",
            ],
          },
          {
            kind: "p",
            parts: [
              "講義や瞑想を通して、仏教の見方を自分の体験と結びつけます。大乗の部では、仏教の古典を題材に、解説や討議を通じて理解を深めます。",
            ],
          },
          {
            kind: "link",
            link: { label: "米国MSBのセミナー紹介（英語）", href: NSS_URL },
          },
        ],
      },
      {
        id: "japan-study",
        title: "日本での学び方",
        blocks: [
          {
            kind: "p",
            parts: [
              "日本では、ズィガー・コントゥル・リンポチェの法話を映像で視聴し、日本語の同時通訳を聞きながら学びます。開催日程や参加方法は、国内の開催案内をご確認ください。",
            ],
          },
          {
            kind: "link",
            link: {
              label: "日本での開催・申込みについて",
              href: "/participate#upcoming",
            },
          },
        ],
      },
    ],
  },
  en: {
    hero: {
      titleLines: ["Nyingma Summer Seminar"],
      lead: "A summer study program on the three yanas of Tibetan Buddhism.",
      image: {
        src: "/images/tpl/retreat.jpg",
        alt: "Green landscape spreading between the mountains",
      },
    },
    sections: [
      {
        title: "What is the Nyingma Summer Seminar?",
        blocks: [
          {
            kind: "p",
            parts: [
              "The main program of study and practice held every summer by Mangala Shri Bhuti in the United States. From the foundations, such as the Four Noble Truths, through the Mahayana and the Vajrayana, participants study the whole of the Buddhist path through the three yanas of Tibetan Buddhism.",
            ],
          },
          {
            kind: "p",
            parts: [
              "Through lectures and meditation, participants connect the Buddhist view with their own experience. In the Mahayana portion, they deepen their understanding of classical Buddhist texts through commentary and discussion.",
            ],
          },
          {
            kind: "link",
            link: {
              label: "The seminar on the MSB (U.S.) site (in English)",
              href: NSS_URL,
            },
          },
        ],
      },
      {
        id: "japan-study",
        title: "How We Study in Japan",
        blocks: [
          {
            kind: "p",
            parts: [
              "In Japan, we study by watching video of Dzigar Kongtrul Rinpoche's teachings with simultaneous Japanese interpretation. For dates and how to take part, please check the announcements for sessions in Japan.",
            ],
          },
          {
            kind: "link",
            link: {
              label: "Sessions in Japan and registration",
              href: "/participate#upcoming",
            },
          },
        ],
      },
    ],
  },
};

// Japan visit page: dates, teacher and program details are managed as events.
export const japanTeachingsCopy: TplPageCopy = {
  ja: {
    hero: {
      titleLines: ["来日法話"],
      lead: "日本で導師から直接教えを受ける機会。",
      image: {
        src: "/images/tpl/annual.jpg",
        alt: "法話の席に座るズィガー・コントゥル・リンポチェ",
      },
    },
    sections: [
      {
        id: "japan-teachings",
        title: "来日法話について",
        blocks: [
          {
            kind: "p",
            parts: [
              "ズィガー・コントゥル・リンポチェとドゥンセ・ジャンポール・ノルブが一年おきに交代で来日する予定です。日本で直接教えを受ける機会として、毎年の法話を開催します。",
            ],
          },
          {
            kind: "p",
            parts: [
              "各回の導師、法話のテーマ、日程、会場、参加条件および申込み方法は、開催案内をご確認ください。",
            ],
          },
          {
            kind: "related",
            links: [
              { label: "導師と伝承", href: "/teachers" },
              { label: "学びと参加", href: "/participate" },
            ],
          },
        ],
      },
    ],
  },
  en: {
    hero: {
      titleLines: ["Teachings During Visits to Japan"],
      lead: "Opportunities to receive teachings directly from the teachers in Japan.",
      image: {
        src: "/images/tpl/annual.jpg",
        alt: "Dzigar Kongtrul Rinpoche seated to give a teaching",
      },
    },
    sections: [
      {
        id: "japan-teachings",
        title: "About the Teachings During Visits to Japan",
        blocks: [
          {
            kind: "p",
            parts: [
              "Dzigar Kongtrul Rinpoche and Dungse Jampal Norbu plan to alternate visits to Japan each year. These annual teachings offer an opportunity to receive teachings directly in Japan.",
            ],
          },
          {
            kind: "p",
            parts: [
              "Please check each event announcement for the teacher, teaching topic, dates, venue, participation requirements, and registration details.",
            ],
          },
          {
            kind: "related",
            links: [
              { label: "Teachers and Lineage", href: "/teachers" },
              { label: "Study and Participation", href: "/participate" },
            ],
          },
        ],
      },
    ],
  },
};
