import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { getPublishedPosts } from "@/server/queries/content";
import { EntryList, EntryRow, MetaList, PageHeading } from "@/components/public/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return { title: `${dict.common?.teachings} — MSB Japan` };
}

const typeLabels: Record<string, Record<string, string>> = {
  ja: { BLOG: "ブログ", TEACHING: "教え", ARTICLE: "記事", AUDIO: "音声", VIDEO: "動画" },
  en: { BLOG: "Blog", TEACHING: "Teaching", ARTICLE: "Article", AUDIO: "Audio", VIDEO: "Video" },
};

export default async function TeachingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const posts = await getPublishedPosts();
  const labels = typeLabels[locale] ?? typeLabels.en ?? {};

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading>{dict.common?.teachings}</PageHeading>

      {posts.length === 0 ? (
        <p className="mt-10 text-charcoal-500">
          {locale === "ja"
            ? "まだ公開されたコンテンツはありません。"
            : "No published content yet."}
        </p>
      ) : (
        <EntryList className="mt-12">
          {posts.map((post) => {
            const slug =
              locale === "en" && post.slugEn ? post.slugEn : post.slugJa;
            const title =
              locale === "en" && post.titleEn ? post.titleEn : post.titleJa;
            const excerpt =
              locale === "en" && post.excerptEn
                ? post.excerptEn
                : post.excerptJa;

            return (
              <EntryRow
                key={post.id}
                href={`/${locale}/teachings/${slug}`}
                title={title}
                meta={
                  <span className="flex flex-col gap-1.5">
                    <MetaList items={[labels[post.type] ?? post.type]} />
                    {post.teacher && (
                      <span>
                        {locale === "en" && post.teacher.nameEn
                          ? post.teacher.nameEn
                          : post.teacher.nameJa}
                      </span>
                    )}
                  </span>
                }
                description={excerpt && <span className="line-clamp-2">{excerpt}</span>}
                date={post.publishedAt?.toLocaleDateString(
                  locale === "ja" ? "ja-JP" : "en-US",
                  { year: "numeric", month: "long", day: "numeric" }
                )}
              />
            );
          })}
        </EntryList>
      )}
    </div>
  );
}
