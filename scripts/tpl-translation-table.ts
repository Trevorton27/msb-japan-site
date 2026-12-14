/**
 * Prints a Markdown JA/EN table for a template copy object, for
 * docs/translations-en.md. Walks the ja and en trees in parallel and lists
 * every text leaf (skipping hrefs, image paths, class names and ids).
 *
 *   pnpm tsx scripts/tpl-translation-table.ts src/content/tpl/participate.ts practiceCopy
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SKIP = new Set([
  "href",
  "src",
  "className",
  "kind",
  "id",
  "img",
  "width",
  "height",
  "plain",
  "back",
]);

function walk(ja: unknown, en: unknown, rows: [string, string][], key = "") {
  if (SKIP.has(key)) return;
  if (typeof ja === "string") {
    rows.push([ja, typeof en === "string" ? en : "(missing)"]);
  } else if (Array.isArray(ja)) {
    ja.forEach((v, i) => walk(v, Array.isArray(en) ? en[i] : undefined, rows));
    if (Array.isArray(en) && en.length !== ja.length)
      rows.push(["(length differs)", `${ja.length} vs ${en.length}`]);
  } else if (ja && typeof ja === "object") {
    for (const [k, v] of Object.entries(ja))
      walk(v, (en as Record<string, unknown> | undefined)?.[k], rows, k);
  }
}

async function main() {
  const [file, name] = process.argv.slice(2);
  if (!file || !name)
    throw new Error("usage: tpl-translation-table.ts <file> <export>");
  const mod = await import(pathToFileURL(resolve(file)).href);
  const copy = mod[name] as { ja: unknown; en: unknown };
  const rows: [string, string][] = [];
  walk(copy.ja, copy.en, rows);
  const cell = (s: string) => s.replace(/\|/g, "\\|");
  console.log("| Japanese (template) | English |\n| --- | --- |");
  for (const [j, e] of rows) console.log(`| ${cell(j)} | ${cell(e)} |`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
