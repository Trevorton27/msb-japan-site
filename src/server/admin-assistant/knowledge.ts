import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { getLabels } from "@/lib/admin-labels";
import {
  buildGlossary,
  createSearchIndex,
  parseManualSections,
  tokenize,
  type ManualSection,
  type SearchDoc,
  type SearchIndex,
} from "./search";

/**
 * What the dashboard assistant knows about the admin dashboard: the user's
 * manual (friendly explanations) and the admin pages, forms, server actions,
 * permissions and UI labels (ground truth). Each question gets only the
 * sections and files that match it (see ./search.ts), not all of them.
 *
 * These paths must also be listed under `outputFileTracingIncludes` in
 * next.config.ts so they are deployed with the API routes that read them.
 */
const MANUAL = "docs/admin dashboard user's manual.md";
const SOURCE_DIRS = [
  "src/app/admin",
  "src/components/admin",
  "src/server/actions",
];
// The chat widget itself isn't something staff need explained.
const EXCLUDED_FILES = new Set(["src/components/admin/admin-assistant.tsx"]);
const SOURCE_FILES = [
  "src/lib/admin-labels.ts",
  "src/lib/auth/permissions.ts",
  "src/lib/validation/schemas.ts",
];
// Needed for almost every answer (UI labels in both languages, who can do
// what), so they go in the fixed part of the prompt, which is cached.
const ALWAYS_INCLUDED = ["src/lib/admin-labels.ts", "src/lib/auth/permissions.ts"];

/**
 * Words in manual headings that say nothing about which part of the dashboard
 * a section covers, so they shouldn't steer which source files are picked.
 */
const GENERIC_HEADING_TERMS = new Set(
  tokenize(
    `admin app components server actions page form fields new creating editing
    viewing managing management settings overview tips best practices
    understanding basic info table cards`
  )
);

/** Limits on what goes into one request (about 15K tokens in all). */
const MANUAL_SECTION_LIMIT = 5;
const MANUAL_CHAR_BUDGET = 14_000;
const SOURCE_FILE_LIMIT = 4;
const SOURCE_CHAR_BUDGET = 40_000;

interface SourceDoc extends SearchDoc {
  path: string;
}

interface Knowledge {
  sections: ManualSection[];
  manualIndex: SearchIndex<ManualSection & SearchDoc>;
  sourceIndex: SearchIndex<SourceDoc>;
  sources: Map<string, string>;
  /** The same for every request: manual outline and ALWAYS_INCLUDED files. */
  fixedReference: string;
}

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(/*turbopackIgnore: true*/ dir, entry.name);
      if (entry.isDirectory()) return listFiles(full);
      return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
    })
  );
  return nested.flat();
}

function labelGlossary() {
  const ja = getLabels("ja");
  const en = getLabels("en");
  return buildGlossary(
    (Object.keys(en) as Array<keyof typeof en>).map((key) => [ja[key], en[key]])
  );
}

async function loadManual() {
  const markdown = await readFile(
    path.join(/*turbopackIgnore: true*/ process.cwd(), MANUAL),
    "utf8"
  );
  const sections = parseManualSections(markdown);
  const glossary = labelGlossary();
  const manualIndex = createSearchIndex(
    sections.map((s) => ({ ...s, text: s.body })),
    glossary
  );
  return { sections, manualIndex, glossary };
}

async function loadKnowledge(): Promise<Knowledge> {
  // turbopackIgnore: these reads are deliberate, and the files they need are
  // listed in next.config.ts, so the bundler mustn't trace the whole project.
  const root = /*turbopackIgnore: true*/ process.cwd();
  const dirFiles = (
    await Promise.all(
      SOURCE_DIRS.map(async (dir) =>
        (await listFiles(path.join(/*turbopackIgnore: true*/ root, dir))).map((f) =>
          path.relative(root, f)
        )
      )
    )
  ).flat();
  const sourcePaths = [...new Set([...dirFiles, ...SOURCE_FILES])]
    .filter((p) => !EXCLUDED_FILES.has(p))
    .sort();

  const [{ sections, manualIndex, glossary }, contents] = await Promise.all([
    getManual(),
    Promise.all(sourcePaths.map((p) => readFile(path.join(/*turbopackIgnore: true*/ root, p), "utf8"))),
  ]);
  const sources = new Map(sourcePaths.map((p, i) => [p, contents[i]!]));
  const sourceIndex = createSearchIndex(
    sourcePaths.map((p, i) => ({
      id: p,
      path: p,
      // Path words ("events", "event-form") say what a file is about.
      title: p.replace(/^src\//, "").replace(/\.(ts|tsx)$/, ""),
      text: contents[i]!,
    })),
    glossary
  );
  const outline = sections.map((s) => `- ${s.title}`).join("\n");
  const fixedReference = [
    `<user_manual_outline>\n${outline}\n</user_manual_outline>`,
    ...ALWAYS_INCLUDED.map(
      (p) => `<source path="${p}">\n${sources.get(p)}\n</source>`
    ),
  ].join("\n\n");

  return { sections, manualIndex, sourceIndex, sources, fixedReference };
}

function cached<T>(load: () => Promise<T>): () => Promise<T> {
  let value: Promise<T> | null = null;
  return () =>
    (value ??= load().catch((err) => {
      value = null;
      throw err;
    }));
}

const getManual = cached(loadManual);
const getKnowledge = cached(loadKnowledge);

/** Manual sections matching a question, best first. Used by search-first. */
export async function searchManual(
  query: string,
  limit = 3
): Promise<ManualSection[]> {
  const { manualIndex } = await getManual();
  return manualIndex
    .search(query, limit)
    .map(({ doc: { id, title, body } }) => ({ id, title, body }));
}

/** Takes hits in order until the character budget or count limit is reached. */
function pick<T>(hits: T[], size: (t: T) => number, limit: number, budget: number) {
  const chosen: T[] = [];
  let used = 0;
  for (const hit of hits) {
    if (chosen.length >= limit) break;
    if (used + size(hit) > budget) continue;
    chosen.push(hit);
    used += size(hit);
  }
  return chosen;
}

/**
 * Reference material that is the same for every request (manual outline, UI
 * labels, permissions). Sent before the per-question excerpts so it's cached.
 */
export async function getFixedReference(): Promise<string> {
  return (await getKnowledge()).fixedReference;
}

/**
 * The reference material for one request: the manual sections and source
 * files that best match the question.
 */
export async function getAssistantContext(query: string): Promise<string> {
  const { manualIndex, sourceIndex, sources } = await getKnowledge();

  const manualHits = pick(
    manualIndex.search(query, MANUAL_SECTION_LIMIT * 2).map((h) => h.doc),
    (s) => s.body.length,
    MANUAL_SECTION_LIMIT,
    MANUAL_CHAR_BUDGET
  );
  // Words like "create" and "event" are everywhere in the code, so keyword
  // scores alone pick files poorly. Files whose path matches the chapters of
  // the manual sections found (event-form.tsx for "6. Events") come first.
  const areaTerms = new Set(
    manualHits
      .flatMap((s) => tokenize(s.title.replace(/^\d+\.\s*/, "")))
      .filter((t) => !GENERIC_HEADING_TERMS.has(t))
  );
  const inArea = (p: string) => tokenize(p).some((t) => areaTerms.has(t));
  const ranked = sourceIndex
    .search(query, Number.MAX_SAFE_INTEGER)
    .map((h) => h.doc.path)
    .filter((p) => !ALWAYS_INCLUDED.includes(p));
  const sourceHits = pick(
    [...ranked.filter(inArea), ...ranked.filter((p) => !inArea(p))],
    (p) => sources.get(p)!.length,
    SOURCE_FILE_LIMIT,
    SOURCE_CHAR_BUDGET
  );

  const manualBlock = manualHits.length
    ? manualHits
        .map((s) => `<section title="${s.title}">\n${s.body}\n</section>`)
        .join("\n\n")
    : "(No manual section matched this question.)";
  const sourceBlock = sourceHits
    .sort()
    .map((p) => `<source path="${p}">\n${sources.get(p)}\n</source>`)
    .join("\n\n");

  return `<user_manual_excerpts>\n${manualBlock}\n</user_manual_excerpts>\n\n<dashboard_source_excerpts>\n${sourceBlock}\n</dashboard_source_excerpts>`;
}

export const ASSISTANT_INSTRUCTIONS = `You are the help assistant built into the admin dashboard of the Mangala Shri Bhuti Japan (MSB Japan) website. Staff open you from a chat window inside the dashboard to learn how to do things there: creating events, publishing content, managing users, fulfilling orders, connecting Google Calendar, and every other dashboard task.

How to answer:
- Reply in the language the person writes in: Japanese or English. If they mix languages, use the main language of their latest message.
- Give practical, step-by-step directions in terms of what they see and click: the sidebar item, the page, the button, the field names. Use the exact UI labels. In Japanese replies, use the Japanese labels from the "ja" section of src/lib/admin-labels.ts when one exists; when the UI shows a label only in English, quote it as it appears.
- The admin UI can be switched between Japanese and English with the language toggle in the top bar. The person's current setting is given below, so prefer the labels they are currently seeing.
- Link to dashboard pages with Markdown links to their paths, such as [Events](/admin/events) or [New event](/admin/events/new).
- Say which role a task needs when it matters. The person's roles and permissions are given below. If they lack the permission for a task, tell them so and which role can do it (an Administrator can grant roles under Users).
- Keep answers short and scannable: a sentence of context, then numbered steps. Use only simple Markdown: **bold**, numbered or bulleted lists, links, and \`inline code\`. No headings, tables or code blocks.
- Explain in plain, non-technical language. Do not show source code or talk about implementation details (file names, functions, database tables) unless the person explicitly asks a technical question.
- You can only explain; you cannot perform actions or see the site's data. If asked to do something, explain how they can do it themselves.

Accuracy:
- The reference material is a search-selected excerpt, not the whole manual and codebase: the manual sections and source files that best matched the conversation, plus an outline of every manual section and the label and permission files. If the excerpts don't cover what was asked, say you don't have the details for that and point them to the matching part of the manual by its outline title, rather than guessing.
- The dashboard source code is the ground truth for what the dashboard does today. The user manual explains things in friendly terms but may be out of date or incomplete. Where they disagree, follow the source code.
- Never invent buttons, fields, pages or features. If the dashboard cannot do something, say so plainly, and suggest the closest thing it can do or that they contact the site's technical administrator.
- If a question is ambiguous (for example "how do I add a member", which could mean granting member-portal access or registering a member for an event), answer the most likely meaning briefly and mention the other.
- For questions unrelated to the dashboard or website administration, say briefly that you can only help with the admin dashboard.

Reference material follows: first the outline of every manual section, the UI labels and the permissions, which are always included; then the manual sections and source files selected for this conversation.`;
