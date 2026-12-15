// /lineage/longchen-nyingtik. JA is verbatim from template v1 `site/lineage.html`
// (vendor/template-v1, commit 643b4c1); the source-credit line is omitted
// (visual exception 8). EN is the approved outline v11 English for the same
// text (excerpted from mangalashribhuti.org; use as-is), as AGENTS.md requires.
import type { TplPageCopy } from "@/components/tpl/static-route";

const IMG = {
  kind: "img" as const,
  className: "modern-path-photo",
  src: "/images/tpl/lineage-thangka.jpg",
  width: 1428,
  height: 759,
  lazy: true,
};

export const longchenNyingtikCopy: TplPageCopy = {
  ja: {
    hero: { titleLines: ["ロンチェン・ニンティック系譜"] },
    sections: [
      {
        id: "lineage",
        className: "illustrated-text",
        ariaLabel: "ロンチェン・ニンティック系譜の詳細",
        blocks: [
          {
            ...IMG,
            alt: "ロンチェン・ニンティック系譜の紹介に掲載されているタンカ",
          },
          {
            kind: "p",
            parts: [
              "ロンチェン･ニンティクは、18世紀の埋蔵経発掘者（テルトン）、持明者ジグメ・リンパにより発見された埋蔵経（テルマ）に依拠する法脈です。ジグメ･リンパは、サーダナ（成就法）、教説、真髄の秘訣からなるこれらの埋蔵経を、グル・パドマサンバヴァ、ダーキニ・イェシェ・ツォギャル、一切智者ロンチェン・ラブジャム、その他の数多くの導師のビジョンから直接授かりました。ジグメ･リンパは、8世紀のチベットの法王ティソン・デツェンの化身で、そのティソン王は、チベットに仏法を堅固に根付かせるべく、グル・パドマサンバヴァをチベットに招来し、チベットで最初の僧院となるサムイェーを建立させた人物です。",
            ],
          },
          {
            kind: "p",
            parts: [
              "グル･リンポチェは、多くの埋蔵経を王と弟子の心相続に埋蔵し、後にその教えを広めるのに最適な状況が整った時、彼らの化身が発掘するように封印しました。ジグメ･リンパは、このような心の埋蔵経の発掘者として、多くのロンチェン・ニンティクのサダナ（成就法）を発掘しています。",
            ],
          },
          {
            kind: "p",
            parts: [
              "ロンチェン･ニンティクの体系は、ニンティク、またはアティ･ヨーガの最深の教え「ゾクチェン（大いなる完成）」の名で知られます。ロンチェン･ニンティクの教えが初めてこの地上にもたらされたのは、ジグメ･リンパがサムイェー近郊の洞窟、サムイェー・チンプで3年間のリトリート（隠遁修行）を行っているときのことでした。彼は、14世紀のアティ･ヨーガ導師、一切智者ロンチェン・ラブジャムに向けられた一点の献身により、3度、ロンチェンパの智法身のビジョンに出会います。この体験を通じて、水が器から別の器に注がれるように、ロンチェンパの教えとアティ・ヨーガの悟り「ゾクチェン」の一切がジグメ・リンパの心に伝授されました。",
            ],
          },
          {
            kind: "p",
            parts: [
              "導師（ラマ）への揺るぎない献身を、勝義諦を了解する最も重要な手段と位置づけるこれらの教えは、今日においても、深甚なるロンチェン・ニンティク体系の心髄となっています。ロンチェン･ニンティクは現在、現存する数多くのニンマ派の法脈の中でも最も幅広く実践されている伝統のひとつであり、その深甚かつ本質的な点から、チベット仏教四派の多くの導師や僧院によって実践されています。",
            ],
          },
          {
            kind: "p",
            parts: [
              "ロンチェン･ニンティクの法脈について詳しくは、『Masters of Meditation and Miracle』（Tulku Thöndup著）を参照ください。",
            ],
          },
        ],
      },
    ],
    after: [
      {
        kind: "link",
        back: true,
        link: { label: "導師と伝承に戻る", href: "/teachers#lineage" },
      },
    ],
  },
  en: {
    hero: { titleLines: ["The Longchen Nyingtik Lineage"] },
    sections: [
      {
        id: "lineage",
        className: "illustrated-text",
        ariaLabel: "The Longchen Nyingtik Lineage, in full",
        blocks: [
          {
            ...IMG,
            alt: "A thangka shown with the introduction to the Longchen Nyingtik lineage",
          },
          {
            kind: "p",
            parts: [
              "The Longchen Nyingtik Lineage is based upon the terma revelations of the 18th century treasure revealer, Rigdzin Jigme Lingpa. These revelations, composed of various sadhanas, teachings and pith instructions, were received by Jigme Lingpa through multiple visionary experiences, in which he directly encountered Guru Padmasambhava, Khandro Yeshe Tsogyal, Omniscient Longchen Rabjam and many other masters. Jigme Lingpa was a reincarnation of the 8th century Dharma King Trisong Detsen, who, in order to firmly establish the Dharma in Tibet, invited Guru Padmasambhava to Tibet to help complete and consecrate Samye, Tibet's first monastery.",
            ],
          },
          {
            kind: "p",
            parts: [
              "During the king's reign, Guru Rinpoche implanted many treasure teachings directly into the king's and other main disciples' mental continuums, to be revealed by their subsequent incarnations when the time was appropriate for their practice and dissemination. Jigme Lingpa discovered many of the Longchen Nyingtik sadhanas in this manner as mind treasures.",
            ],
          },
          {
            kind: "p",
            parts: [
              "The Longchen Nyingtik tradition is perhaps most well known for its cycle of nyingtik, or innermost essence teachings on Atiyoga, the Great Perfection. Jigme Lingpa received these teachings during the course of a three-year retreat he undertook at Samye Chimphu, the great retreat complex of meditation caves near Samye. Due to his single-pointed devotion to the 14th century Atiyoga master, Omniscient Longchen Rabjam (“Longchenpa”), Jigme Lingpa was able to meet Longchenpa's wisdom body in three successive visions. Through this experience, he received the entirety of Longchenpa's teachings and realization of Atiyoga, the Great Perfection, like water being poured from one vessel into another.",
            ],
          },
          {
            kind: "p",
            parts: [
              "These teachings became the profound heart core of the Longchen Nyingtik lineage, which is characterized even today by its reliance on unwavering devotion to the guru as the primary means of realizing the absolute truth. The Longchen Nyingtik remains even today as one of the most widely practiced of the numerous existent Nyingma lineages. It is practiced by many masters and monasteries of all four main schools of Tibetan Buddhism, primarily due to its profound and essential nature.",
            ],
          },
          {
            kind: "p",
            parts: [
              "For further reading about the Longchen Nyingtik lineage, consult Tulku Thöndup's Masters of Meditation and Miracles.",
            ],
          },
        ],
      },
    ],
    after: [
      {
        kind: "link",
        back: true,
        link: {
          label: "Back to Teachers and Lineage",
          href: "/teachers#lineage",
        },
      },
    ],
  },
};
