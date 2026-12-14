import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getTeachingsByFormat } from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplTeachingArchive } from "@/components/tpl/teachings";

// Template v1 MSBJ Link list (site/msbj-link.html). This static segment takes
// precedence over /teachings/[slug].

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: teachingsCopy(locale).msbjLink.hero.titleLines.join("") };
}

export default async function MsbjLinkPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = teachingsCopy(locale as Locale).msbjLink;
  const posts = await getTeachingsByFormat("MSBJ_LINK", locale);

  return (
    <div className="tpl">
      <TplPageHero hero={t.hero} />
      <div className="wrap content">
        <section>
          <h2>{t.listTitle}</h2>
          <p>{t.intro}</p>
          <TplTeachingArchive locale={locale} posts={posts} />
        </section>
        <p>
          <Link className="text-link" href={`/${locale}${t.back.href}`}>
            {t.back.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
