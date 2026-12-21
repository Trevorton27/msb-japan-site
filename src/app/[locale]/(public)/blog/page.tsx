import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getTeachingsByFormat } from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplTeachingArchive } from "@/components/tpl/teachings";

// Template v1 Dharma Articles list (site/dharma-articles.html).

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: teachingsCopy(locale).dharma.hero.titleLines.join("") };
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = teachingsCopy(locale as Locale).dharma;
  const articles = await getTeachingsByFormat("DHARMA_ARTICLE", locale);

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        <TplTeachingArchive locale={locale} posts={articles} thumbnails />
        <p>
          <Link className="text-link" href={`/${locale}${t.back.href}`}>
            {t.back.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
