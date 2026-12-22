/**
 * Local keyword search over the admin user manual and dashboard source.
 *
 * Used two ways:
 * - Search first: the assistant widget shows matching manual sections before
 *   anyone calls the model.
 * - Retrieval: when staff do ask the model, only the best-matching manual
 *   sections and source files go into the prompt, instead of everything.
 *
 * Plain BM25 with no external services. English text is split into words;
 * Japanese text into overlapping two-character pieces, since it has no spaces.
 * The manual is in English, so Japanese questions are first expanded with the
 * English names of the dashboard terms they mention (see `expandQuery`).
 */

export interface ManualSection {
  /** Stable id, e.g. "6-events/creating-a-new-event/basic-info". */
  id: string;
  /** Heading path, e.g. "6. Events › Creating a New Event". */
  title: string;
  /** The section's Markdown, without its own heading line. */
  body: string;
}

export interface SearchDoc {
  id: string;
  /** Weighted more heavily than the text. */
  title: string;
  text: string;
}

export interface SearchHit<T> {
  doc: T;
  score: number;
}

const STOPWORDS = new Set(
  `a an and are as at be by can could do does for from get go have how i if in
  into is it its me my of on or our should so that the their them then there
  these this to use using want was we what when where which who why will with
  would you your please help need make`.split(/\s+/)
);

const CJK_CHARS = "\\u3040-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff\\uff66-\\uff9f々ー";
const CJK_RUN = new RegExp(`[${CJK_CHARS}]+`, "g");
const HAS_CJK = new RegExp(`[${CJK_CHARS}]`);

/**
 * A deliberately crude stemmer. It only has to map a word's forms to the same
 * key ("create", "creates", "created", "creating" → "creat"), not to a real word.
 */
export function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  return w;
}

/** Splits text into search terms: stemmed English words and Japanese bigrams. */
export function tokenize(text: string): string[] {
  const terms: string[] = [];

  for (const run of text.match(CJK_RUN) ?? []) {
    if (run.length === 1) terms.push(run);
    for (let i = 0; i < run.length - 1; i++) terms.push(run.slice(i, i + 2));
  }

  const latin = text
    .replace(CJK_RUN, " ")
    // camelCase and PascalCase identifiers in source code become words.
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase();
  for (const word of latin.match(/[a-z0-9]+/g) ?? []) {
    if (word.length < 2 || STOPWORDS.has(word)) continue;
    terms.push(stem(word));
  }
  return terms;
}

/**
 * Common words in staff questions that aren't UI labels. UI labels come from
 * the admin label table and are added by `buildGlossary`.
 */
const BASE_GLOSSARY: Record<string, string> = {
  作成: "create new",
  作る: "create new",
  作り方: "create",
  リセット: "reset",
  見る: "view",
  見られ: "view",
  確認: "view check",
  一覧: "list view",
  検索: "search filter",
  絞り込み: "filter",
  新規: "new create",
  追加: "add",
  登録: "registration register",
  編集: "edit",
  変更: "change edit",
  更新: "update",
  削除: "delete",
  公開: "publish published",
  非公開: "draft unpublish",
  下書き: "draft",
  予約: "schedule",
  繰り返し: "recurring",
  定期: "recurring",
  毎週: "recurring weekly",
  価格: "price pricing",
  料金: "price pricing",
  無料: "free",
  場所: "location",
  オンライン: "online",
  日時: "date time schedule",
  時間: "time",
  画像: "image",
  写真: "image photo",
  ユーザー: "user",
  ユーザ: "user",
  会員: "member",
  メンバー: "member",
  役割: "role",
  ロール: "role",
  権限: "permission role",
  管理者: "administrator",
  パスワード: "password",
  ログイン: "sign in",
  サインイン: "sign in",
  ログアウト: "sign out",
  お知らせ: "news blog",
  ブログ: "blog",
  記事: "article post",
  投稿: "post",
  教え: "teaching",
  翻訳: "translation translator",
  英語: "english",
  日本語: "japanese",
  スラッグ: "slug",
  在庫: "stock inventory",
  発送: "ship shipping",
  返金: "refund",
  寄付: "donation",
  寄附: "donation",
  注文: "order",
  商品: "product",
  書籍: "book",
  本: "book",
  センター: "center",
  カレンダー: "calendar",
  グーグル: "google",
  連携: "connect integration",
  接続: "connect",
  同期: "sync",
  解除: "disconnect",
  リダイレクト: "redirect",
  分析: "analytics",
  アクセス: "access",
  監査: "audit",
  ログ: "log",
  お問い合わせ: "contact message",
  問い合わせ: "contact message",
  メッセージ: "message",
  返信: "reply",
  ソーシャル: "social",
  資料: "resource",
  リソース: "resource",
  動画: "video",
  音声: "audio",
  アナウンス: "announcement",
  設定: "settings",
};

/** Japanese term → English terms, longest Japanese terms first. */
export function buildGlossary(
  labelPairs: Array<[ja: string, en: string]> = []
): Array<[string, string]> {
  const merged = new Map<string, string>(Object.entries(BASE_GLOSSARY));
  for (const [ja, en] of labelPairs) {
    // Labels are often full phrases; only short ones are useful as terms.
    const term = ja.replace(/[（(].*?[）)]|[。、…\.]+$/g, "").trim();
    if (!term || term.length > 12 || !HAS_CJK.test(term)) continue;
    const prev = merged.get(term);
    merged.set(term, prev ? `${prev} ${en}` : en);
  }
  return [...merged].sort((a, b) => b[0].length - a[0].length);
}

/** Appends the English for any Japanese dashboard terms in the query. */
export function expandQuery(
  query: string,
  glossary: Array<[string, string]>
): string {
  let rest = query;
  const extra: string[] = [];
  for (const [ja, en] of glossary) {
    if (rest.includes(ja)) {
      extra.push(en);
      // Stop shorter terms inside this one (ユーザ in ユーザー) matching again.
      rest = rest.split(ja).join(" ");
    }
  }
  return extra.length ? `${query} ${extra.join(" ")}` : query;
}

/** Splits the manual into one section per ##, ### or #### heading. */
export function parseManualSections(markdown: string): ManualSection[] {
  const sections: ManualSection[] = [];
  // The current heading at each level: [##, ###, ####].
  const path: string[] = [];
  let current: { level: number; lines: string[] } | null = null;
  let inFence = false;

  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const flush = () => {
    if (!current) return;
    const body = current.lines
      .filter((l) => l.trim() !== "---")
      .join("\n")
      .trim();
    // filter: a #### straight under a ## leaves no ### heading.
    const headings = path.slice(0, current.level - 1).filter(Boolean);
    // Skip the table of contents and headings with nothing under them.
    if (body && !/^table of contents$/i.test(headings.at(-1) ?? "")) {
      sections.push({
        id: headings.map(slug).join("/"),
        title: headings.join(" › "),
        body,
      });
    }
    current = null;
  };

  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    const heading = inFence ? null : line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      flush();
      const level = heading[1]!.length;
      path.length = level - 2;
      path.push(heading[2]!.trim());
      current = { level, lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();
  return sections;
}

/** A short plain-text preview of a section. */
export function excerpt(body: string, max = 200): string {
  const plain = body
    .split("\n")
    .filter((l) => l.trim() && !/^\s*(#|\||```)/.test(l))
    .join(" ")
    .replace(/\*\*|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain;
}

const TITLE_WEIGHT = 3;
const K1 = 1.2;
const B = 0.75;

export interface SearchIndex<T extends SearchDoc> {
  search(query: string, limit: number): SearchHit<T>[];
}

export function createSearchIndex<T extends SearchDoc>(
  docs: T[],
  glossary: Array<[string, string]> = []
): SearchIndex<T> {
  const termFreqs = docs.map((doc) => {
    const tf = new Map<string, number>();
    const add = (terms: string[], weight: number) => {
      for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + weight);
    };
    add(tokenize(doc.title), TITLE_WEIGHT);
    add(tokenize(doc.text), 1);
    return tf;
  });
  const lengths = termFreqs.map((tf) =>
    [...tf.values()].reduce((a, b) => a + b, 0)
  );
  const avgLength = lengths.reduce((a, b) => a + b, 0) / (docs.length || 1);
  const docFreq = new Map<string, number>();
  for (const tf of termFreqs) {
    for (const t of tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
  }

  return {
    search(query, limit) {
      // Terms no document contains (most Japanese fragments, against the
      // English manual) can't match, so they don't count toward `needed`.
      const terms = [...new Set(tokenize(expandQuery(query, glossary)))].filter(
        (t) => docFreq.has(t)
      );
      if (terms.length === 0) return [];

      const hits: SearchHit<T>[] = [];
      docs.forEach((doc, i) => {
        const tf = termFreqs[i]!;
        let score = 0;
        let matched = 0;
        for (const term of terms) {
          const f = tf.get(term);
          if (!f) continue;
          matched++;
          const n = docFreq.get(term)!;
          const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
          score +=
            (idf * f * (K1 + 1)) /
            (f + K1 * (1 - B + (B * lengths[i]!) / avgLength));
        }
        // A single shared common word isn't a match worth showing.
        const needed = terms.length >= 3 ? 2 : 1;
        if (matched >= needed) hits.push({ doc, score });
      });

      return hits.sort((a, b) => b.score - a.score).slice(0, limit);
    },
  };
}
