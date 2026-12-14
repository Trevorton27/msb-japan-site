/**
 * Imports the template v1 teachings (26 dharma articles, 4 MSBJ Links) as one
 * ContentPost per teaching, and the seven teaching topics as Topic rows, from
 * the vendored template (vendor/template-v1, commit 643b4c1):
 *   - site/dharma-*.html, site/link-*.html: title, date, photo, body;
 *   - docs/teaching-topics.json: topics, primary/related topic per teaching,
 *     editorialRationale (stored as ContentPost.editorialNote, never rendered).
 *
 * Non-destructive and idempotent:
 *   - Topics are created when missing; existing topics are left as they are.
 *   - A post whose slugJa exists is never overwritten. If it was made by this
 *     import (same format), only its empty template fields are filled in; if
 *     not, it is reported as a conflict and skipped.
 *   - New posts are created with status REVIEW. --publish moves posts of this
 *     import that are still in REVIEW to PUBLISHED (publishedAt = display date).
 *   - Nothing is deleted.
 *
 * Dry run (default) prints what would change. To write, pass --apply with
 * --host=<database host>, which must match DATABASE_URL's host:
 *
 *   pnpm tsx scripts/import-template-v1-teachings.ts
 *   pnpm tsx scripts/import-template-v1-teachings.ts --apply --host=localhost
 *   pnpm tsx scripts/import-template-v1-teachings.ts --apply --host=localhost --publish
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { PrismaClient, type TeachingFormat } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const VENDOR = join(process.cwd(), "vendor/template-v1");
const IMAGE_BASE = "/images/tpl/";

type TopicJson = { slug: string; title: string; prompt: string; scope: string };
type EntryJson = {
  path: string;
  title: string;
  date: string;
  format: "dharma-article" | "msbj-link";
  primaryTheme: string;
  relatedThemes: string[];
  editorialRationale: string;
};

export type ParsedTeaching = {
  slugJa: string;
  titleJa: string;
  format: TeachingFormat;
  displayDate: string;
  issueNumber: number | null;
  imageUrl: string | null;
  bodyJa: string;
  primaryTopic: string;
  relatedTopics: string[];
  editorialNote: string;
};

/** dharma-2020-12-09.html → 2020-12-09; link-link1.html → link1 (see route map). */
export function teachingSlug(path: string): string {
  return path
    .replace(/\.html$/, "")
    .replace(/^(dharma|link)-/, "")
    .toLowerCase();
}

/** ＃１《…》 / #3《…》 → 1 / 3 (full-width digits too). */
export function issueNumberFromTitle(title: string): number | null {
  const m = title.normalize("NFKC").match(/^#\s*(\d+)/);
  return m ? Number(m[1]) : null;
}

const ALLOWED = new Set(["P", "DIV", "SPAN", "BR", "STRONG", "EM", "B", "I"]);

/** Keeps only plain text structure: allowed tags without attributes, text. */
export function cleanBody(article: Element): string {
  const doc = article.ownerDocument;
  const out = doc.createElement("div");
  const copy = (from: Node, to: Node) => {
    for (const child of Array.from(from.childNodes)) {
      if (child.nodeType === 3) {
        to.appendChild(doc.createTextNode(child.textContent ?? ""));
      } else if (child.nodeType === 1) {
        const el = child as Element;
        if (ALLOWED.has(el.tagName)) {
          const clone = doc.createElement(el.tagName.toLowerCase());
          copy(el, clone);
          to.appendChild(clone);
        } else {
          copy(el, to); // unwrap unknown tags, keep their text
        }
      }
    }
  };
  copy(article, out);
  return out.innerHTML
    .replace(/<(p|div|span)>\s*<\/\1>/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export function parseTeaching(entry: EntryJson, html: string): ParsedTeaching {
  const doc = new JSDOM(html).window.document;
  const article = doc.querySelector("article.teaching-reading");
  if (!article) throw new Error(`${entry.path}: no article.teaching-reading`);
  const date =
    article.querySelector("time")?.getAttribute("datetime") ?? entry.date;
  const img = article.querySelector("img.teaching-article-photo");
  article.querySelector("p.teaching-date")?.remove();
  img?.remove();
  article.querySelectorAll(".photo-credit").forEach((el) => el.remove());
  const src = img?.getAttribute("src") ?? null;
  return {
    slugJa: teachingSlug(entry.path),
    titleJa: entry.title,
    format: entry.format === "msbj-link" ? "MSBJ_LINK" : "DHARMA_ARTICLE",
    displayDate: date,
    issueNumber:
      entry.format === "msbj-link" ? issueNumberFromTitle(entry.title) : null,
    imageUrl: src ? IMAGE_BASE + src.replace(/^images\//, "") : null,
    bodyJa: cleanBody(article),
    primaryTopic: entry.primaryTheme,
    relatedTopics: entry.relatedThemes.filter((t) => t !== entry.primaryTheme),
    editorialNote: entry.editorialRationale,
  };
}

export function loadTemplate() {
  const json = JSON.parse(
    readFileSync(join(VENDOR, "docs/teaching-topics.json"), "utf8")
  ) as {
    topics: TopicJson[];
    publishedEntries: EntryJson[];
  };
  const teachings = json.publishedEntries.map((e) =>
    parseTeaching(e, readFileSync(join(VENDOR, "site", e.path), "utf8"))
  );
  return { topics: json.topics, teachings };
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const publish = args.includes("--publish");
  const hostArg = args
    .find((a) => a.startsWith("--host="))
    ?.slice("--host=".length);

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const host = new URL(url).hostname;
  console.log(`Target database host: ${host}`);
  if (apply && hostArg?.toLowerCase() !== host.toLowerCase()) {
    throw new Error(
      `Refusing to write: pass --host=${host} to confirm the target.`
    );
  }
  const verb = (v: string) => (apply ? v : `would ${v}`);

  const { topics, teachings } = loadTemplate();
  const slugs = new Set(teachings.map((t) => t.slugJa));
  if (slugs.size !== teachings.length)
    throw new Error("Duplicate teaching slugs in the template");

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
  try {
    // Topics
    const topicIds = new Map<string, string>();
    for (const [i, t] of topics.entries()) {
      const existing = await prisma.topic.findUnique({
        where: { slug: t.slug },
      });
      if (existing) {
        topicIds.set(t.slug, existing.id);
        continue;
      }
      console.log(`${verb("create")} topic: ${t.slug} (${t.title})`);
      if (apply) {
        const row = await prisma.topic.create({
          data: {
            slug: t.slug,
            titleJa: t.title,
            promptJa: t.prompt,
            scopeJa: t.scope,
            sortOrder: i,
          },
        });
        topicIds.set(t.slug, row.id);
      }
    }

    // Teachings
    const counts = {
      created: 0,
      filled: 0,
      unchanged: 0,
      conflicts: 0,
      published: 0,
    };
    for (const t of teachings) {
      const primaryTopicId = topicIds.get(t.primaryTopic) ?? null;
      const existing = await prisma.contentPost.findUnique({
        where: { slugJa: t.slugJa },
        include: { relatedTopics: true },
      });

      if (!existing) {
        counts.created++;
        console.log(
          `${verb("create")} [${t.format}] ${t.slugJa}: ${t.titleJa}`
        );
        if (apply) {
          await prisma.contentPost.create({
            data: {
              slugJa: t.slugJa,
              titleJa: t.titleJa,
              bodyJa: t.bodyJa,
              type: "TEACHING",
              status: "REVIEW",
              format: t.format,
              displayDate: new Date(`${t.displayDate}T00:00:00Z`),
              issueNumber: t.issueNumber,
              imageUrl: t.imageUrl,
              editorialNote: t.editorialNote,
              primaryTopicId,
              relatedTopics: {
                create: t.relatedTopics
                  .map((slug) => topicIds.get(slug))
                  .filter((id): id is string => Boolean(id))
                  .map((topicId) => ({ topicId })),
              },
            },
          });
        }
        continue;
      }

      if (existing.format !== t.format) {
        counts.conflicts++;
        console.log(
          `CONFLICT: slug ${t.slugJa} is used by another post ("${existing.titleJa}"); skipped`
        );
        continue;
      }

      const fill: Record<string, unknown> = {};
      if (!existing.displayDate)
        fill.displayDate = new Date(`${t.displayDate}T00:00:00Z`);
      if (existing.issueNumber == null && t.issueNumber != null)
        fill.issueNumber = t.issueNumber;
      if (!existing.imageUrl && t.imageUrl) fill.imageUrl = t.imageUrl;
      if (!existing.editorialNote) fill.editorialNote = t.editorialNote;
      if (!existing.primaryTopicId && primaryTopicId)
        fill.primaryTopicId = primaryTopicId;
      if (!existing.bodyJa) fill.bodyJa = t.bodyJa;
      if (Object.keys(fill).length) {
        counts.filled++;
        console.log(
          `${verb("fill")} ${Object.keys(fill).join(", ")}: ${t.slugJa}`
        );
        if (apply)
          await prisma.contentPost.update({
            where: { id: existing.id },
            data: fill,
          });
      } else {
        counts.unchanged++;
      }
    }

    if (publish) {
      const toPublish = await prisma.contentPost.findMany({
        where: {
          slugJa: { in: [...slugs] },
          status: "REVIEW",
          format: { not: null },
        },
      });
      for (const p of toPublish) {
        counts.published++;
        console.log(`${verb("publish")}: ${p.slugJa}`);
        if (apply) {
          await prisma.contentPost.update({
            where: { id: p.id },
            data: {
              status: "PUBLISHED",
              publishedAt: p.displayDate ?? new Date(),
            },
          });
        }
      }
    }

    console.log(
      `\n${teachings.length} teachings: ${counts.created} new, ${counts.filled} filled, ` +
        `${counts.unchanged} unchanged, ${counts.conflicts} conflicts` +
        (publish ? `, ${counts.published} to publish` : "")
    );
    if (!apply)
      console.log("Dry run only. Re-run with --apply --host=<host> to write.");
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith("import-template-v1-teachings.ts")) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
