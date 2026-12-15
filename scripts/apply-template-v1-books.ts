/**
 * Adds the three books shown in template v1 (index.html and resources.html#books)
 * as Book records. Idempotent and non-destructive:
 *   - a book whose slugJa already exists is never overwritten; only its empty
 *     subtitle/description/image fields are filled in;
 *   - nothing is deleted or deactivated.
 *
 * Dry run (default) prints what would change. To write, pass --apply together
 * with --host=<database host>, which must match DATABASE_URL's host, so the
 * target is always named on the command line:
 *
 *   pnpm tsx scripts/apply-template-v1-books.ts
 *   pnpm tsx scripts/apply-template-v1-books.ts --apply --host=localhost
 *
 * Japanese text is verbatim from the template. English titles are the books'
 * published English editions; English subtitles/descriptions are logged in
 * docs/translations-en.md for MSBJ review.
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export const TEMPLATE_BOOKS = [
  {
    slugJa: "kokoro-no-atatakami-tsewa",
    slugEn: "training-in-tenderness",
    titleJa: "心の温かみ、「ツェワ」の教え",
    titleEn: "Training in Tenderness",
    subtitleJa: "仏教が説く、世界を変える開かれた心",
    subtitleEn:
      "Buddhist Teachings on Tsewa, the Radical Openness of Heart That Can Change the World",
    descriptionJa: "心を開く力を育て、人との関わりや日々の実践に生かす。",
    descriptionEn:
      "Cultivating the power to open our hearts, and bringing it into our relationships and daily practice.",
    imageUrl: "/images/tpl/tsewa.jpg",
    sortOrder: 0,
  },
  {
    slugJa: "kokoro-no-kagami-wo-mitsumeru",
    slugEn: "its-up-to-you",
    titleJa: "心の鏡を見つめる",
    titleEn: "It's Up to You",
    subtitleJa: "日常に行き渡らせるチベット仏教の教え",
    subtitleEn: "Tibetan Buddhist Teachings That Reach into Everyday Life",
    descriptionJa: "日常に起こる出来事を手がかりに、自分の心の働きを見つめる。",
    descriptionEn:
      "Using the events of daily life as clues, we look at the workings of our own mind.",
    imageUrl: "/images/tpl/mirror.png",
    sortOrder: 1,
  },
  {
    slugJa: "kokoro-no-hikari-ga-sashikomu-toki",
    slugEn: "light-comes-through",
    titleJa: "心の光が差し込むとき",
    titleEn: "Light Comes Through",
    subtitleJa: "生来の知性に目覚める仏教の教え",
    subtitleEn: "Buddhist Teachings on Awakening to Our Natural Intelligence",
    descriptionJa:
      "生来の知性に目を向ける、ズィガー・コントゥル・リンポチェの教え。",
    descriptionEn:
      "Dzigar Kongtrul Rinpoche's teachings on turning toward our natural intelligence.",
    imageUrl: "/images/tpl/light-comes-through.jpg",
    sortOrder: 2,
  },
] as const;

const AUTHOR = {
  authorJa: "ズィガー・コントゥル・リンポチェ",
  authorEn: "Dzigar Kongtrul Rinpoche",
};
const FILLABLE = [
  "subtitleJa",
  "subtitleEn",
  "descriptionJa",
  "descriptionEn",
  "imageUrl",
] as const;

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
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

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
  try {
    for (const book of TEMPLATE_BOOKS) {
      const existing = await prisma.book.findUnique({
        where: { slugJa: book.slugJa },
      });
      if (!existing) {
        const slugEnTaken = await prisma.book.findUnique({
          where: { slugEn: book.slugEn },
        });
        const data = {
          ...book,
          ...AUTHOR,
          slugEn: slugEnTaken ? null : book.slugEn,
          active: true,
        };
        console.log(`${apply ? "create" : "would create"}: ${book.titleJa}`);
        if (apply) await prisma.book.create({ data });
        continue;
      }
      const fill: Record<string, string> = {};
      for (const key of FILLABLE) if (!existing[key]) fill[key] = book[key];
      if (Object.keys(fill).length === 0) {
        console.log(`unchanged: ${book.titleJa}`);
        continue;
      }
      console.log(
        `${apply ? "fill" : "would fill"} ${Object.keys(fill).join(", ")}: ${book.titleJa}`
      );
      if (apply)
        await prisma.book.update({ where: { id: existing.id }, data: fill });
    }
    if (!apply)
      console.log("Dry run only. Re-run with --apply --host=<host> to write.");
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith("apply-template-v1-books.ts")) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
