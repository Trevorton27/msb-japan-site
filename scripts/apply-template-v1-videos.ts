/**
 * Adds the five videos shown in template v1 (site/video-teachings.html) as
 * published Video records. Idempotent and non-destructive: a video whose
 * YouTube id already appears in any Video.youtubeUrl is left untouched, and
 * nothing is deleted or unpublished.
 *
 * Dry run (default) prints what would change. To write, pass --apply together
 * with --host=<database host>, which must match DATABASE_URL's host:
 *
 *   pnpm tsx scripts/apply-template-v1-videos.ts
 *   pnpm tsx scripts/apply-template-v1-videos.ts --apply --host=localhost
 *
 * Japanese titles are verbatim from the template; English titles are
 * translations logged in docs/translations-en.md for MSBJ review.
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export const TEMPLATE_VIDEOS = [
  {
    id: "eWioc-WijEw",
    titleJa:
      "『ダライ・ラマ・グローバル・ビジョン・サミット2024』でのリンポチェによる法話（2024年7月）",
    titleEn:
      "Rinpoche's Talk at the “Dalai Lama Global Vision Summit 2024” (July 2024)",
  },
  {
    id: "LbS3PB_vk7I",
    titleJa: "『現代のヨーギ』（2010年8月）",
    titleEn: "“The Modern Yogi” (August 2010)",
  },
  {
    id: "VcSxou-Qdts",
    titleJa: "『進路を示す菩提心』（2011年9月）",
    titleEn: "“Bodhicitta Shows the Way” (September 2011)",
  },
  {
    id: "RHOSPDgDZO0",
    titleJa: "『精神の道の歩みを遅らせる罪悪感』（2019年1月再投稿）",
    titleEn:
      "“Guilt That Slows Our Progress on the Spiritual Path” (reposted January 2019)",
  },
  {
    id: "VUlBNXVhgG4",
    titleJa: "『概念の覆いを取り除く』（2019年1月再投稿）",
    titleEn: "“Removing the Veil of Concepts” (reposted January 2019)",
  },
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
    for (const [i, v] of TEMPLATE_VIDEOS.entries()) {
      const existing = await prisma.video.findFirst({
        where: { youtubeUrl: { contains: v.id } },
      });
      if (existing) {
        console.log(`unchanged (exists): ${v.titleJa}`);
        continue;
      }
      console.log(`${apply ? "create" : "would create"}: ${v.titleJa}`);
      if (apply) {
        await prisma.video.create({
          data: {
            titleJa: v.titleJa,
            titleEn: v.titleEn,
            youtubeUrl: `https://www.youtube.com/watch?v=${v.id}`,
            category: "TEACHING",
            sortOrder: i,
            published: true,
            publishedAt: new Date(),
          },
        });
      }
    }
    if (!apply)
      console.log("Dry run only. Re-run with --apply --host=<host> to write.");
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith("apply-template-v1-videos.ts")) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
