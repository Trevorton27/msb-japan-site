// /lineage/modern-path. JA is verbatim from template v1 `site/modern-path.html`
// (vendor/template-v1, commit 643b4c1); the source-credit line is omitted
// (visual exception 8). EN is a translation of the JA, logged in
// docs/translations-en.md for MSBJ review.
import type { TplPageCopy } from "@/components/tpl/static-route";

const IMG = {
  kind: "img" as const,
  className: "modern-path-photo",
  src: "/images/tpl/about-msbj.jpg",
  width: 2016,
  height: 1072,
};

export const modernPathCopy: TplPageCopy = {
  ja: {
    hero: { titleLines: ["現代における精神の道"] },
    sections: [
      {
        id: "modern-path",
        className: "illustrated-text",
        ariaLabel: "現代における精神の道の詳細",
        blocks: [
          { ...IMG, alt: "富士山を望むベンチに座る人" },
          {
            kind: "p",
            parts: [
              "人生には、ときおり初対面でも心に深い印象を残す人がいます。おそらく、そのとき心打たれるのは、その人の醸し出す無私の力強さや、溢れる自信、目の奥に輝く智慧の光、身体からにじみ出る暖かさではないでしょうか。そのような人と出会うことで、私たちの知性や好奇心は刺激され、「ただ平凡に生きるこの人生の本当の意味とは何だろう？」という探求心が芽生えることがあります。ズィガー・コントゥル・リンポチェは、そのような人物のひとりです。",
            ],
          },
          {
            kind: "p",
            parts: [
              "今の時代、智慧を連綿と受け継ぐ法脈に出会うことは稀です。そのような中、ズィガー・コントゥル・リンポチェは、チベット仏教ニンマ派の正当な法脈を伝承しています。インドの地で高僧の父と熱心な修行者の母のもとに生まれたコントゥル・リンポチェは、幼い頃に化身ラマ（トゥルク）として認定され、僧院で伝統的な仏教の教えを修習しました。その後、インドという地に生まれながらも、彼の人生は伝統的な枠を超えて展開します。青年期には、各地の導師から教えを授かるために、一人、生活に必要なわずかな荷物を背負い、路傍の廃屋を寝床としながら、インド国内を旅します。後に、現在の妻エリザベスと出会い、結婚。これがアメリカに移り住むきっかけとなりました。現在、コントゥル・リンポチェはアメリカを中心に、精神性の遺産を現代文化の糸で編み込みながら、彼が「生涯を賭けた仕事」と呼ぶ、仏法の真正な智慧を関心のある人に伝えるという仕事に従事しています。",
            ],
          },
          {
            kind: "p",
            parts: [
              "コントゥル・リンポチェは、「現代社会における精神の道とは、精神修行と日常生活を融合させることにある」と述べています。リンポチェは自らの人生においても、仏教を説き、法脈・家族・弟子に誠実に関わり、ときにはアーティストとして抽象画の製作に情熱を注ぎながら、その一方で自立心を保ち、リトリート（隠遁修行）に喜びを見出して自ら道を歩むという揺るぎなき決意を堅持することに努めています。これらすべてを実践し、修行と日常生活を融合させています。修行と日常を融合するとは、心の本性を離れることなく、人生の喜びや困難など、あらゆる体験に、柔軟かつ勇敢に、そして探求心を持って取り組むことを意味します。",
            ],
          },
        ],
      },
    ],
    after: [
      {
        kind: "link",
        back: true,
        link: { label: "導師と伝承に戻る", href: "/teachers#modern-path" },
      },
    ],
  },
  en: {
    hero: { titleLines: ["A Spiritual Path for Modern Times"] },
    sections: [
      {
        id: "modern-path",
        className: "illustrated-text",
        ariaLabel: "A Spiritual Path for Modern Times, in full",
        blocks: [
          {
            ...IMG,
            alt: "A person sitting on a bench looking out toward Mount Fuji",
          },
          {
            kind: "p",
            parts: [
              "Every so often in life we meet someone who leaves a deep impression on us, even at a first meeting. Perhaps what moves us then is the selfless strength they give off, their abundant confidence, the light of wisdom shining in their eyes, the warmth that radiates from them. Meeting such a person can stimulate our intellect and curiosity, and awaken in us a spirit of inquiry: “What is the true meaning of this life, lived in such an ordinary way?” Dzigar Kongtrul Rinpoche is one such person.",
            ],
          },
          {
            kind: "p",
            parts: [
              "In our times it is rare to encounter a lineage through which wisdom has been passed down unbroken. Dzigar Kongtrul Rinpoche holds an authentic lineage of the Nyingma school of Tibetan Buddhism. Born in India to a father who was a high lama and a mother who was a devoted practitioner, Kongtrul Rinpoche was recognized as a reincarnate lama (tulku) when he was young and trained in the traditional Buddhist teachings in a monastery. Although he was born in India, his life went on to unfold beyond the traditional framework. As a young man, in order to receive teachings from masters in many places, he traveled across India alone, carrying on his back the few belongings he needed and sleeping in abandoned houses by the roadside. Later he met his wife, Elizabeth, and they married; this was what led him to move to the United States. Today, based mainly in the United States, Kongtrul Rinpoche weaves a spiritual heritage together with the threads of modern culture as he carries out what he calls his “life's work”: sharing the authentic wisdom of the Dharma with those who are interested.",
            ],
          },
          {
            kind: "p",
            parts: [
              "Kongtrul Rinpoche has said that “the spiritual path in modern society lies in integrating spiritual practice with daily life.” In his own life, too, while teaching Buddhism, engaging sincerely with his lineage, family and students, and at times devoting himself as an artist to abstract painting, he strives to keep his independence and to hold to an unwavering determination to walk the path himself, finding joy in retreat. Practicing all of these, he integrates practice and daily life. To integrate practice and daily life means, without departing from the nature of mind, to engage every experience, including life's joys and difficulties, with flexibility, courage and a spirit of inquiry.",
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
          href: "/teachers#modern-path",
        },
      },
    ],
  },
};
