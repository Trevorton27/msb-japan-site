// Teachers and Lineage page copy. JA is verbatim from template v1
// `site/teacher.html` (vendor/template-v1, commit 643b4c1). EN is a
// translation of the JA, logged in docs/translations-en.md for MSBJ review.
import type { Locale } from "@/lib/i18n/config";

export type TeacherSection = {
  id: string;
  title: string;
  img: string;
  alt: string;
  width: number;
  height: number;
  paras: string[];
  link?: { label: string; href: string };
};

export type TeachersCopy = {
  title: string;
  sections: TeacherSection[];
};

// Profile pages are /teachers/<Teacher.slugJa>; the EN route accepts it too.
const RINPOCHE = "/teachers/dzigar-kongtrul-rinpoche";
const DUNGSE = "/teachers/dungse-jampal-norbu";
export const TEMPLATE_TEACHER_SLUGS = [
  "dzigar-kongtrul-rinpoche",
  "dungse-jampal-norbu",
];

const ja: TeachersCopy = {
  title: "導師と伝承",
  sections: [
    {
      id: "modern-path",
      title: "現代における精神の道",
      img: "/images/tpl/about-msbj.jpg",
      alt: "富士山を望むベンチに座る人",
      width: 2016,
      height: 1072,
      paras: [
        "ズィガー・コントゥル・リンポチェは、精神修行と日常生活を結びつけることを大切にしています。教えを説き、家族や弟子と関わり、絵を描き、リトリートで修行する。その生き方にも、教えと暮らしのつながりが表れています。",
        "心の本性を離れず、人生の喜びや困難に探求心を持って向き合う。その一つひとつの体験が、修行の場になります。",
      ],
      link: {
        label: "現代における精神の道を読む",
        href: "/lineage/modern-path",
      },
    },
    {
      id: "rinpoche",
      title: "ズィガー・コントゥル・リンポチェ",
      img: "/images/tpl/rinpoche-profile.jpg",
      alt: "ズィガー・コントゥル・リンポチェ",
      width: 1400,
      height: 745,
      paras: [
        "1964年、北インドに生まれ、幼少期にジャムグン・コントゥル・ロドゥ・タイェの化身と認定されました。根本の師ディルゴ・ケンツェ・リンポチェから、チベット仏教ニンマ派のロンチェン・ニンティクの教えを受け継ぎました。",
        "1989年に米国へ移住し、ナロパ大学で仏教哲学を教え、同じ時期にマンガラ・シュリ・ブティを設立しました。仏教の古典を学ぶシェダを重視し、日常の困難の中で心にどう向き合うかを、現代の暮らしに即して伝えています。",
      ],
      link: { label: "リンポチェの詳しいプロフィールを読む", href: RINPOCHE },
    },
    {
      id: "dungse",
      title: "ドゥンセ・ジャンポール・ノルブ",
      img: "/images/tpl/dungse-profile.jpg",
      alt: "ドゥンセ・ジャンポール・ノルブ",
      width: 1400,
      height: 745,
      paras: [
        "ズィガー・コントゥル・リンポチェのご子息で、法脈の継承者です。ディルゴ・ケンツェ・リンポチェは、幼いドゥンセ・ジャンポール・ノルブを法脈の継承者として育てるよう、コントゥル・リンポチェに手紙で託しました。",
        "父であり師でもあるリンポチェのもとで教えを受け、インドや米国でシェダを学び、リトリートで修行を深めてきました。自身の体験に根ざし、仏教の教えを日々の暮らしに生かす道を、ユーモアを交えて伝えています。",
      ],
      link: {
        label: "ドゥンセ・ジャンポール・ノルブの詳しいプロフィールを読む",
        href: DUNGSE,
      },
    },
    {
      id: "lineage",
      title: "ロンチェン・ニンティック系譜",
      img: "/images/tpl/lineage-thangka.jpg",
      alt: "ロンチェン・ニンティック系譜の紹介に掲載されているタンカ",
      width: 1428,
      height: 759,
      paras: [
        "ロンチェン・ニンティックは、18世紀にジグメ・リンパが明らかにした埋蔵経（テルマ）に基づく、チベット仏教ニンマ派の法脈です。成就法や教説を含み、その中心にゾクチェン（大いなる完成）の教えがあります。",
        "師から弟子へと受け継がれ、MSBの学びと実践の土台となっています。",
      ],
      link: {
        label: "系譜について詳しく読む",
        href: "/lineage/longchen-nyingtik",
      },
    },
    {
      id: "buddhism",
      title: "仏教について",
      img: "/images/tpl/about-buddhism.jpg",
      alt: "日本公式サイトの「仏教について」に掲載されている写真",
      width: 1500,
      height: 798,
      paras: [
        "仏教は、インドで悟りを開いたブッダが、自らの体験に基づいて説いた教えに始まります。心と体験をありのままに見つめ、苦しみの原因を理解し、本来備わる智慧と慈悲をあらわにする道です。",
        "チベット仏教は、解脱を目指す基礎の教え、すべての存在の利益を願う大乗、金剛乗の実践を、段階的な道として伝えてきました。MSBが受け継ぐロンチェン・ニンティックは、チベット仏教のニンマ派に属する法脈です。",
      ],
    },
  ],
};

const en: TeachersCopy = {
  title: "Teachers and Lineage",
  sections: [
    {
      ...ja.sections[0]!,
      title: "A Spiritual Path for Modern Times",
      alt: "A person sitting on a bench looking out toward Mount Fuji",
      paras: [
        "Dzigar Kongtrul Rinpoche places great importance on bringing spiritual practice and daily life together. Teaching, spending time with his family and students, painting, practicing in retreat: the connection between the teachings and life shows in the way he lives as well.",
        "Without departing from the nature of mind, we meet life's joys and difficulties with a spirit of inquiry. Each of those experiences becomes a place of practice.",
      ],
      link: {
        label: "Read “A Spiritual Path for Modern Times”",
        href: "/lineage/modern-path",
      },
    },
    {
      ...ja.sections[1]!,
      title: "Dzigar Kongtrul Rinpoche",
      alt: "Dzigar Kongtrul Rinpoche",
      paras: [
        "Born in northern India in 1964, Rinpoche was recognized in early childhood as an incarnation of Jamgön Kongtrul Lodrö Thayé. From his root teacher, Dilgo Khyentse Rinpoche, he received the Longchen Nyingtik teachings of the Nyingma school of Tibetan Buddhism.",
        "In 1989 he moved to the United States, where he taught Buddhist philosophy at Naropa University and, during the same period, founded Mangala Shri Bhuti. He places great emphasis on shedra, the study of the classical Buddhist texts, and teaches how to work with the mind amid everyday difficulties in ways suited to modern life.",
      ],
      link: { label: "Read Rinpoche's full profile", href: RINPOCHE },
    },
    {
      ...ja.sections[2]!,
      title: "Dungse Jampal Norbu",
      alt: "Dungse Jampal Norbu",
      paras: [
        "The son of Dzigar Kongtrul Rinpoche and a lineage holder. In a letter, Dilgo Khyentse Rinpoche entrusted Kongtrul Rinpoche with raising the young Dungse Jampal Norbu as a holder of the lineage.",
        "He has received teachings from Rinpoche, who is both his father and his teacher, studied in shedra in India and the United States, and deepened his practice in retreat. Rooted in his own experience, he teaches, with humor, a way of bringing the Buddhist teachings into daily life.",
      ],
      link: { label: "Read Dungse Jampal Norbu's full profile", href: DUNGSE },
    },
    {
      ...ja.sections[3]!,
      title: "The Longchen Nyingtik Lineage",
      alt: "A thangka shown with the introduction to the Longchen Nyingtik lineage",
      paras: [
        "The Longchen Nyingtik is a lineage of the Nyingma school of Tibetan Buddhism based on the treasure teachings (terma) revealed by Jigme Lingpa in the eighteenth century. It includes sadhanas (practice texts) and instructions, and at its heart are the teachings of Dzogchen, the Great Perfection.",
        "Passed down from teacher to student, it is the foundation of study and practice in MSB.",
      ],
      link: {
        label: "Read more about the lineage",
        href: "/lineage/longchen-nyingtik",
      },
    },
    {
      ...ja.sections[4]!,
      title: "About Buddhism",
      alt: "The photo shown on the “About Buddhism” page of the official Japanese site",
      paras: [
        "Buddhism began with the teachings of the Buddha, who attained awakening in India and taught on the basis of his own experience. It is a path of looking at mind and experience just as they are, understanding the causes of suffering, and revealing the wisdom and compassion that are innately present.",
        "Tibetan Buddhism has passed down, as a gradual path, the foundational teachings aimed at liberation, the Mahayana with its aspiration for the benefit of all beings, and the practices of the Vajrayana. The Longchen Nyingtik, which MSB carries on, is a lineage belonging to the Nyingma school of Tibetan Buddhism.",
      ],
    },
  ],
};

export function teachersCopy(locale: Locale): TeachersCopy {
  return locale === "en" ? en : ja;
}
