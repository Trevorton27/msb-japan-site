// Home page copy. JA is verbatim from template v1 `site/index.html`
// (vendor/template-v1, commit 643b4c1). EN is a translation of the JA, logged
// in docs/translations-en.md for MSBJ review. Keep the two stores separate.
import type { Locale } from "@/lib/i18n/config";

export type HomeCopy = {
  eyebrow: string;
  heroLines: [string, string];
  heroLead: string;
  heroLink: string;
  heroImageAlt: string;
  missionTitle: string;
  missions: { title: string; body: string; link: string; href: string }[];
  teachersTitle: string;
  teachers: {
    name: string;
    body: string;
    link: string;
    href: string;
    img: string;
    alt: string;
  }[];
  teachersLink: string;
  engageTitle: string;
  engageLead: string;
  entries: { title: string; body: string; href: string }[];
  booksTitle: string;
  booksLink: string;
  coverAlt: (title: string) => string;
  centersTitle: string;
  centersLead: string;
  centers: { name: string; body: string; img: string; alt: string }[];
  centersLink: string;
  sanghaLink: string;
};

const ja: HomeCopy = {
  eyebrow: "チベット仏教の智慧と実践",
  heroLines: ["当たり前を問い直す。", "体験を通して、真実を探求する。"],
  heroLead: "チベット仏教の智慧を通して、心と世界の本質にやすらぐ。",
  heroLink: "MSBJのビジョンを読む →",
  heroImageAlt: "スローンに座るズィガー・コントゥル・リンポチェ",
  missionTitle: "仏教の智慧を広く届け、悟りへの道を支える。",
  missions: [
    {
      title: "仏教の智慧を日常に。",
      body: "信仰や所属にかかわらず、仏教の智慧に触れ、日々の暮らしや人との関わりに生かせる機会を届けます。",
      link: "教えに触れる",
      href: "/teachings",
    },
    {
      title: "社会の中に生きながら、世俗を超える道を歩む。",
      body: "チベット仏教の伝統に根ざし、仕事や家庭のある日々の中で、在家として悟りを目指すための学びと実践を支えます。",
      link: "仏道を歩む",
      href: "/path",
    },
  ],
  teachersTitle: "導師と伝承",
  teachers: [
    {
      name: "ズィガー・コントゥル・リンポチェ",
      body: "チベット仏教ニンマ派のロンチェン・ニンティックの伝承を受け継ぎ、現代を生きる人々に教えを伝えています。",
      link: "リンポチェについて",
      href: "/teachers#rinpoche",
      img: "/images/tpl/rinpoche-wisteria-home.jpg",
      alt: "紫の藤の花のそばに立つズィガー・コントゥル・リンポチェ",
    },
    {
      name: "ドゥンセ・ジャンポール・ノルブ",
      body: "コントゥル・リンポチェのご子息であり法脈の継承者。自らの学びと修行をもとに、仏教の教えを日々の暮らしに生かす道を伝えています。",
      link: "ドゥンセ・ジャンポール・ノルブについて",
      href: "/teachers#dungse",
      img: "/images/tpl/dungse.jpg",
      alt: "ドゥンセ・ジャンポール・ノルブ",
    },
  ],
  teachersLink: "来日・法話の案内",
  engageTitle: "あなたに合った入り口から。",
  engageLead: "関心や暮らしに合わせて、どこからでも始められます。",
  entries: [
    {
      title: "教えに触れる",
      body: "短い法話、記事、動画、書籍から、自分のペースで学ぶ。",
      href: "/teachings",
    },
    {
      title: "実際に体験する",
      body: "京都・亀岡を中心に、瞑想会や対面勉強会、公開法話に参加する。",
      href: "/participate",
    },
    {
      title: "体系的に学ぶ",
      body: "系譜オンライントレーニングで、仏教の教えと実践を段階的に学ぶ。",
      href: "/lineage-training",
    },
  ],
  booksTitle: "リンポチェの著書から学ぶ",
  booksLink: "書籍の紹介を読む",
  coverAlt: (title) => `『${title}』の表紙`,
  centersTitle: "学びと実践の場",
  centersLead:
    "京都・亀岡と南伊豆の拠点では、サンガの仲間が共に学び、実践し、互いの歩みを支えています。",
  centers: [
    {
      name: "タシ・ガチル",
      body: "京都・亀岡の修学センター",
      img: "/images/tpl/kameoka.jpg",
      alt: "タシ・ガチルの建物",
    },
    {
      name: "タシ・チョリン",
      body: "南伊豆のリトリート・センター",
      img: "/images/tpl/izu.jpg",
      alt: "タシ・チョリンの座禅会場",
    },
  ],
  centersLink: "活動拠点について",
  sanghaLink: "サンガについて",
};

const en: HomeCopy = {
  eyebrow: "The Wisdom and Practice of Tibetan Buddhism",
  heroLines: [
    "Question what we take for granted.",
    "Seek the truth through experience.",
  ],
  heroLead:
    "Through the wisdom of Tibetan Buddhism, rest in the true nature of mind and the world.",
  heroLink: "Read MSBJ's Vision →",
  heroImageAlt: "Dzigar Kongtrul Rinpoche seated on a throne",
  missionTitle:
    "Sharing the wisdom of Buddhism widely, and supporting the path to awakening.",
  missions: [
    {
      title: "Buddhist wisdom in daily life.",
      body: "Whatever your faith or affiliation, we offer opportunities to encounter the wisdom of Buddhism and bring it into your daily life and your relationships with others.",
      link: "Explore the Teachings",
      href: "/teachings",
    },
    {
      title: "Living in society while walking a path beyond the worldly.",
      body: "Rooted in the Tibetan Buddhist tradition, we support the study and practice of lay practitioners who aspire to awakening amid days filled with work and family.",
      link: "Walk the Buddhist Path",
      href: "/path",
    },
  ],
  teachersTitle: "Teachers and Lineage",
  teachers: [
    {
      name: "Dzigar Kongtrul Rinpoche",
      body: "Holder of the Longchen Nyingtik lineage of the Nyingma school of Tibetan Buddhism, Rinpoche shares the teachings with people living in the modern world.",
      link: "About Rinpoche",
      href: "/teachers#rinpoche",
      img: "/images/tpl/rinpoche-wisteria-home.jpg",
      alt: "Dzigar Kongtrul Rinpoche standing beside purple wisteria",
    },
    {
      name: "Dungse Jampal Norbu",
      body: "Kongtrul Rinpoche's son and lineage holder. Drawing on his own study and practice, he teaches a way of bringing the Buddhist teachings into daily life.",
      link: "About Dungse Jampal Norbu",
      href: "/teachers#dungse",
      img: "/images/tpl/dungse.jpg",
      alt: "Dungse Jampal Norbu",
    },
  ],
  teachersLink: "Visits to Japan and Public Teachings",
  engageTitle: "Begin from the entry point that suits you.",
  engageLead:
    "You can start anywhere, according to your interests and way of life.",
  entries: [
    {
      title: "Explore the Teachings",
      body: "Learn at your own pace through short teachings, articles, videos and books.",
      href: "/teachings",
    },
    {
      title: "Experience in Person",
      body: "Join meditation sessions, in-person study groups and public teachings, centered in Kameoka, Kyoto.",
      href: "/participate",
    },
    {
      title: "Structured Learning",
      body: "Study the Buddhist teachings and practice step by step in the Online Lineage Course.",
      href: "/lineage-training",
    },
  ],
  booksTitle: "Learn from Rinpoche's Books",
  booksLink: "Read about the books",
  coverAlt: (title) => `Cover of "${title}"`,
  centersTitle: "Places to Study and Practice",
  centersLead:
    "At our centers in Kameoka, Kyoto and Minami-Izu, members of the sangha study and practice together and support one another along the way.",
  centers: [
    {
      name: "Tashi Gachil",
      body: "Study center in Kameoka, Kyoto",
      img: "/images/tpl/kameoka.jpg",
      alt: "The Tashi Gachil building",
    },
    {
      name: "Tashi Choling",
      body: "Retreat center in Minami-Izu",
      img: "/images/tpl/izu.jpg",
      alt: "The meditation hall at Tashi Choling",
    },
  ],
  centersLink: "About Our Centers",
  sanghaLink: "About the Sangha",
};

export function homeCopy(locale: Locale): HomeCopy {
  return locale === "en" ? en : ja;
}
