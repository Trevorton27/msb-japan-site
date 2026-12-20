// About page copy. JA is verbatim from template v1 `site/about.html`
// (vendor/template-v1, commit 643b4c1). EN is a translation of the JA, logged
// in docs/translations-en.md for MSBJ review; where outline v11 already has
// approved English for the same text (vision quote, sangha heading and quote,
// center name meanings), that English is used.
import type { Locale } from "@/lib/i18n/config";

type Center = {
  name: string;
  location: string;
  body: string;
  meaning: string;
  img: string;
  alt: string;
};

export type AboutCopy = {
  title: string;
  lead: string;
  heroImageAlt: string;
  visionTitle: string;
  visionQuote: string[]; // lines, joined with <br>
  visionQuoteBy: string;
  visionParas: string[];
  studyTitle: string;
  studyParas: string[];
  sanghaTitle: string;
  sanghaMotto: string;
  sanghaParas: string[];
  sanghaQuote: string;
  sanghaLinks: { label: string; href: string }[];
  historyTitle: string;
  historyFounded: { before: string; link: string; after: string };
  historyPara: string;
  historyLinks: { label: string; href: string }[];
  centersTitle: string;
  centers: Center[];
};

const ja: AboutCopy = {
  title: "MSB Japanについて",
  lead: "MSB Japanは、ズィガー・コントゥル・リンポチェの指導のもと、チベット仏教ニンマ派の教えを共に学び、実践するコミュニティーです。非営利の一般社団法人です。",
  heroImageAlt: "富士山を望むベンチに座る人",
  visionTitle: "MSBJのビジョン",
  visionQuote: [
    "結局のところ、伝統的な教えも、形式にとらわれない教えも、目指すところは一つである。",
    "自分を重要視する心を和らげ、真実が入る余地をつくることである。",
  ],
  visionQuoteBy: "ズィガー・コントゥル・リンポチェ",
  visionParas: [
    "体験を見つめ、先入観を問い直すと、幸せを願い、苦しみから自由でありたいという心を、すべての存在と分かち合っていることに気づきます。",
    "生まれながらに備わる仏性を見いだし、自他の利益のために解放への道を歩む。MSBの活動を貫く目的は、すべての存在が苦しみから解放されることです。",
  ],
  studyTitle: "学び・実践・奉仕",
  studyParas: [
    "リトリート（隠遁修行）で伝授されるゾクチェンを目指し、仏教の教えを体系的に学び、ロジョン（心の訓練）などの修行を段階的に深めます。",
    "奉仕も修行の一部です。学び・実践・奉仕を通して自己へのとらわれを和らげ、他者のために行動する力を育てます。一人ひとりが生まれながらに具わる覚りの本性に触れられるよう、その歩みを支えます。",
  ],
  sanghaTitle: "サンガ",
  sanghaMotto: "「仏法に調和した文化を築く」",
  sanghaParas: [
    "サンガは、仏法を共に学び、実践する共同体です。教えを聞き、熟考し、互いに支え合いながら、日々の考え方や行動に教えを生かします。",
    "共に取り組む中で出会う喜びや困難も、実践を深める機会です。リンポチェは、その歩みを次のように語っています。",
  ],
  sanghaQuote:
    "サンガにおける共同作業とは、目的地を同じとする者たちが1隻の船に乗り込み、共に輪廻の大海を航海するようなものだ。",
  sanghaLinks: [
    { label: "初めての方へ", href: "/start" },
    { label: "導師と伝承", href: "/teachers" },
  ],
  historyTitle: "日本での歩み",
  historyFounded: {
    before: "2001年4月、リンポチェの初来日に合わせ、米国の",
    link: "Mangala Shri Bhuti",
    after:
      "の日本支部として設立。活動を将来に継承するため、2015年11月に一般社団法人となりました。",
  },
  historyPara:
    "伝統的な仏典に基づく法話会や、月例の勉強会・座禅会を通して、教えを日々の暮らしに生かす機会を届けています。",
  historyLinks: [
    { label: "法人概要", href: "/organization-info" },
    { label: "沿革", href: "/history" },
    { label: "定款", href: "/bylaws" },
  ],
  centersTitle: "活動拠点",
  centers: [
    {
      name: "タシ・ガチル",
      location: "京都・亀岡の修学センター",
      body: "田園風景が広がる京都府亀岡市にある、築100年を超える古民家です。MSB Japanの主な修学拠点として、法話会や月例の勉強会・座禅会を開いています。",
      meaning: "タシ・ガチルは「吉祥なる歓喜の円環」を意味します。",
      img: "/images/tpl/kameoka-home.jpg",
      alt: "タシ・ガチルの建物",
    },
    {
      name: "タシ・チョリン",
      location: "南伊豆のリトリート・センター",
      body: "南伊豆の海近く、高台の自然に囲まれた山荘です。敷地内の能舞台では、座禅会やドゥルプチュ（集中的な供養行）を行っています。",
      meaning: "タシ・チョリンは「吉祥なる仏法の地」を意味します。",
      img: "/images/tpl/izu.jpg",
      alt: "タシ・チョリンの座禅会場",
    },
  ],
};

const en: AboutCopy = {
  title: "About MSB Japan",
  lead: "MSB Japan is a community that studies and practices the teachings of the Nyingma school of Tibetan Buddhism together, under the guidance of Dzigar Kongtrul Rinpoche. It is a non-profit general incorporated association.",
  heroImageAlt: "A person sitting on a bench looking out toward Mount Fuji",
  visionTitle: "MSBJ's Vision",
  visionQuote: [
    "In the end, all teachings—traditional or informal—have one aim: to help reduce self-importance and make room for the truth.",
  ],
  visionQuoteBy: "Dzigar Kongtrul Rinpoche",
  visionParas: [
    "When we look closely at our experience and question our preconceptions, we realize that we share with all beings the wish to be happy and to be free from suffering.",
    "To discover the buddha nature with which we are born, and to walk the path of liberation for the benefit of ourselves and others: the purpose that runs through all of MSB's activities is the liberation of all beings from suffering.",
  ],
  studyTitle: "Study, Practice and Service",
  studyParas: [
    "Aiming toward Dzogchen, which is transmitted in retreat, we study the Buddhist teachings systematically and deepen practices such as Lojong (mind training) step by step.",
    "Service is also part of practice. Through study, practice and service, we loosen our fixation on self and develop the strength to act for the sake of others. We support each person's journey so that they can come into contact with the awakened nature that is innately theirs.",
  ],
  sanghaTitle: "Sangha",
  sanghaMotto: "“Building a culture in harmony with the Dharma.”",
  sanghaParas: [
    "The sangha is a community that studies and practices the Dharma together. Listening to the teachings, reflecting on them and supporting one another, we bring the teachings into our everyday thinking and actions.",
    "The joys and difficulties we meet as we work together are also opportunities to deepen our practice. Rinpoche describes this journey as follows:",
  ],
  sanghaQuote:
    "Working together within the sangha is like a group of people bound for the same destination boarding a single boat and sailing together across the great ocean of samsara.",
  sanghaLinks: [
    { label: "Start Here", href: "/start" },
    { label: "Teachers and Lineage", href: "/teachers" },
  ],
  historyTitle: "Our Path in Japan",
  historyFounded: {
    before:
      "Founded in April 2001, to coincide with Rinpoche's first visit to Japan, as the Japanese branch of ",
    link: "Mangala Shri Bhuti",
    after:
      " in the United States. In November 2015 it became a general incorporated association, so that its activities can be carried on into the future.",
  },
  historyPara:
    "Through teaching gatherings based on traditional Buddhist texts, and monthly study groups and One-Day Meditation Retreats, we offer opportunities to bring the teachings into daily life.",
  historyLinks: [
    { label: "Organization Overview", href: "/organization-info" },
    { label: "History", href: "/history" },
    { label: "Bylaws", href: "/bylaws" },
  ],
  centersTitle: "Our Centers",
  centers: [
    {
      name: "Tashi Gachil",
      location: "Study center in Kameoka, Kyoto",
      body: "A traditional farmhouse more than 100 years old, set amid the rural scenery of Kameoka City, Kyoto Prefecture. As MSB Japan's main center for study, it hosts teaching gatherings and monthly study groups and One-Day Meditation Retreats.",
      meaning: "Tashi Gachil means “Auspicious Coil of Joy.”",
      img: "/images/tpl/kameoka-home.jpg",
      alt: "The Tashi Gachil building",
    },
    {
      name: "Tashi Choling",
      location: "Retreat center in Minami-Izu",
      body: "A mountain lodge surrounded by nature, on high ground near the sea in Minami-Izu. On the Noh stage on its grounds, we hold meditation retreats and drupchö (intensive offering practice).",
      meaning: "Tashi Choling means “Auspicious Place of Dharma.”",
      img: "/images/tpl/izu.jpg",
      alt: "The meditation hall at Tashi Choling",
    },
  ],
};

export function aboutCopy(locale: Locale): AboutCopy {
  return locale === "en" ? en : ja;
}
