// Walking the Buddhist Path (/path) and Online Lineage Course
// (/lineage-training) copy. JA is verbatim from template v1 `site/path.html`
// and `site/lineage-training.html` (vendor/template-v1, commit 643b4c1). EN is
// a translation of the JA, logged in docs/translations-en.md for MSBJ review.
import type { Locale } from "@/lib/i18n/config";

type Link = { label: string; href: string };

export type PathCopy = {
  titleLines: [string, string];
  lead: string;
  heroImageAlt: string;
  laityTitle: string;
  laityBody: string;
  shedraTitle: string;
  shedraBody: string;
  shedraLink: Link;
  studentTitle: string;
  studentParas: [string, string];
  courseLink: Link;
  links: [Link, Link];
};

const pathJa: PathCopy = {
  titleLines: ["社会の中に生きながら、", "世俗を超える道を歩む。"],
  lead: "仕事や家庭を持ちながら、在家として悟りへの道を歩む。",
  heroImageAlt: "青空と白い雲の下に連なる祈りの旗",
  laityTitle: "悟りへの道は、出家者だけのものではない。",
  laityBody:
    "仕事や家庭を持ちながら、導師のもとで仏教を学び、瞑想で確かめ、日々の暮らしで実践します。喜びや苦しみを智慧と慈悲を育てる機会として、すべての存在の利益のために悟りを目指します。",
  shedraTitle: "古典を学び、実践の土台を築く",
  shedraBody:
    "シェダでは、毎年、仏教の古典から教えの思想的・哲学的な根幹を学びます。現代に伝えられる教えの背景を理解し、日常でどう実践するかを考える土台とします。",
  shedraLink: { label: "シェダについて", href: "/participate/shedra" },
  studentTitle: "師弟関係を結ぶ",
  studentParas: [
    "リンポチェの教えに触れ、この伝承に沿って修行を深めたいと思う方は、師の教えや資質をよく知ったうえで、弟子として歩むかどうかを自ら選びます。",
    "師弟関係を結んだ後は、リンポチェの導きのもと、前行で修行の土台を築き、成就法の実践を深めます。心の本性についての教えと伝授を受けながら、ゾクチェンの道を歩みます。",
  ],
  courseLink: {
    label: "コース３「ニンティック（心髄）」を見る",
    href: "/lineage-training#course-3",
  },
  links: [
    { label: "導師と伝承", href: "/teachers" },
    { label: "瞑想と実践", href: "/participate/practice" },
  ],
};

const pathEn: PathCopy = {
  titleLines: [
    "Living in society,",
    "while walking a path beyond the worldly.",
  ],
  lead: "Walking the path to awakening as lay practitioners, while having work and family.",
  heroImageAlt: "Prayer flags strung beneath a blue sky and white clouds",
  laityTitle: "The path to awakening is not only for monastics.",
  laityBody:
    "While having work and family, we study Buddhism under a teacher, confirm it through meditation and practice it in daily life. Taking joys and sufferings as opportunities to cultivate wisdom and compassion, we aspire to awakening for the benefit of all beings.",
  shedraTitle: "Studying the classics to build a foundation for practice",
  shedraBody:
    "In shedra, each year we study the intellectual and philosophical core of the teachings through the classical Buddhist texts. This gives us a foundation for understanding the background of the teachings handed down to the present day, and for considering how to practice them in daily life.",
  shedraLink: { label: "About Shedra", href: "/participate/shedra" },
  studentTitle: "Entering a Teacher–Student Relationship",
  studentParas: [
    "Those who have encountered Rinpoche's teachings and wish to deepen their practice in accordance with this lineage first come to know the teacher's teachings and qualities well, and then choose for themselves whether to walk the path as a student.",
    "After entering the teacher–student relationship, under Rinpoche's guidance, students build a foundation for practice through the preliminary practices and deepen their practice of sadhanas. Receiving teachings and transmissions on the nature of mind, they walk the path of Dzogchen.",
  ],
  courseLink: {
    label: "See Course 3, “Nyingtik (Heart Essence)”",
    href: "/lineage-training#course-3",
  },
  links: [
    { label: "Teachers and Lineage", href: "/teachers" },
    { label: "Meditation and Practice", href: "/participate/practice" },
  ],
};

export type TrainingCopy = {
  title: string;
  lead: string;
  heroImageAlt: string;
  methodTitle: string;
  methodBody: string;
  coursesTitle: string;
  courses: { id: string; title: string; body: string; link?: Link }[];
  interestTitle: string;
  interestBody: string;
  links: Link[];
};

const trainingJa: TrainingCopy = {
  title: "系譜オンライントレーニング",
  lead: "チベット仏教の伝承に沿って、教えと実践を体系的に学ぶ。",
  heroImageAlt: "雲間から差す光が海面に映る風景",
  methodTitle: "教えを聞き、考え、実践する",
  methodBody:
    "系譜オンライントレーニングは、MSB Japanの主要な修学プログラムです。法話を題材に、教えを聞き、熟考し、瞑想する「聞思修」を重ねます。教えを日々の体験と結びつけ、そこで得た気づきを分かち合いながら、理解を深めます。",
  coursesTitle: "3つの講座",
  courses: [
    {
      id: "course-1",
      title: "コース１　目覚めた知性と穏やかな心",
      body: "日々の苦しみや葛藤にどう向き合うかを、仏教徒であることを前提とせずに学びます。呼吸に注意を向けるシャマタ瞑想から始め、ツェワ（心の温かみ）、自己内省、人無我、四無量心を取り上げます。",
      // The template links the old site's course page (pg852); the app's
      // legacy redirect maps that page to this post.
      link: {
        label: "開催・受講案内を見る",
        href: "/teachings/online-training",
      },
    },
    {
      id: "course-2",
      title: "コース２　仏教徒であること",
      body: "コース１を修了した方を対象に、仏教の基本的な教えの中で、日々の学びと実践を深めます。三宝への帰依、菩提心と菩薩戒、空性・縁起・仏性を学び、四無量心の瞑想や菩薩戒の実践を通して、教えを日常につなげます。",
    },
    {
      id: "course-3",
      title: "コース３　ニンティック（心髄）",
      body: "コース２を修了し、ズィガー・コントゥル・リンポチェの弟子として、ロンチェン・ニンティックの伝承に沿って金剛乗の道を歩むことを考えている方のための講座です。四つの熟考、師と系譜との関わり、灌頂と誓いを学び、MSBの系譜に加わることの意味を考えます。",
    },
  ],
  interestTitle: "関心に合わせて",
  interestBody:
    "法話や記事を自分のペースで読むことも、京都・亀岡などでの対面活動を体験することもできます。",
  links: [
    { label: "教えに触れる", href: "/teachings" },
    { label: "実際に体験する", href: "/participate" },
    { label: "仏道を歩む", href: "/path" },
  ],
};

const trainingEn: TrainingCopy = {
  title: "Online Lineage Course",
  lead: "Study the teachings and practice systematically, in accordance with the Tibetan Buddhist lineage.",
  heroImageAlt:
    "Light breaking through the clouds, reflected on the surface of the sea",
  methodTitle: "Hearing, contemplating and practicing the teachings",
  methodBody:
    "The Online Lineage Course is MSB Japan's main study program. Taking dharma talks as its material, it repeats the cycle of hearing, contemplating and meditating on the teachings. By connecting the teachings with everyday experience and sharing the insights that arise there, participants deepen their understanding.",
  coursesTitle: "Three Courses",
  courses: [
    {
      id: "course-1",
      title: "Course 1: Awakened Intelligence and a Peaceful Mind",
      body: "Without assuming that you are a Buddhist, you learn how to meet everyday suffering and conflict. Beginning with shamatha meditation, which directs attention to the breath, the course takes up tsewa (warmth of heart), self-reflection, the selflessness of the person and the four immeasurables.",
      link: {
        label: "See course dates and how to apply",
        href: "/teachings/online-training-en",
      },
    },
    {
      id: "course-2",
      title: "Course 2: Being a Buddhist",
      body: "For those who have completed Course 1, this course deepens daily study and practice within the basic teachings of Buddhism. Participants study refuge in the Three Jewels; bodhichitta and the bodhisattva vow; and emptiness, interdependence and buddha nature, and connect the teachings with daily life through meditation on the four immeasurables and the practice of the bodhisattva vow.",
    },
    {
      id: "course-3",
      title: "Course 3: Nyingtik (Heart Essence)",
      body: "A course for those who have completed Course 2 and are considering walking the Vajrayana path as students of Dzigar Kongtrul Rinpoche, in accordance with the Longchen Nyingtik lineage. Participants study the four contemplations, the relationship with the teacher and the lineage, and empowerment and vows, and consider what it means to join the MSB lineage.",
    },
  ],
  interestTitle: "According to Your Interests",
  interestBody:
    "You can read talks and articles at your own pace, or experience in-person activities in places such as Kameoka, Kyoto.",
  links: [
    { label: "Explore the Teachings", href: "/teachings" },
    { label: "Experience in Person", href: "/participate" },
    { label: "Walk the Buddhist Path", href: "/path" },
  ],
};

export function pathCopy(locale: Locale): PathCopy {
  return locale === "en" ? pathEn : pathJa;
}

export function trainingCopy(locale: Locale): TrainingCopy {
  return locale === "en" ? trainingEn : trainingJa;
}
