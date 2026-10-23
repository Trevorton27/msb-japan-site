import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { getPublishedPosts } from "@/server/queries/content";
import { EntryList, EntryRow, PageHeading } from "@/components/public/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.common.dharmaArticles} — MSB Japan`,
    description: dict.resources.dharmaArticlesIntro,
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const posts = await getPublishedPosts({ type: "BLOG" });

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.resources.dharmaArticlesIntro}>
        {dict.common.dharmaArticles}
      </PageHeading>

      {posts.length === 0 ? (
        <p className="mt-10 text-charcoal-500">
          {locale === "ja"
            ? "まだブログ記事はありません。"
            : "No blog posts yet."}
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
                href={`/${locale}/blog/${slug}`}
                title={title}
                meta={
                  post.teacher &&
                  (locale === "en" && post.teacher.nameEn
                    ? post.teacher.nameEn
                    : post.teacher.nameJa)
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
