import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { pathCopy } from "@/content/tpl/path";

// Template v1 "仏道を歩む" page (site/path.html).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return { title: dict.tpl?.path };
}

export default async function PathPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = pathCopy(locale as Locale);
  const href = (path: string) => `/${locale}${path}`;

  return (
    <div className="tpl">
      <div className="hero page-hero">
        <div className="wrap page-hero-grid">
          <div>
            <h1>
              {t.titleLines[0]}
              <br />
              {t.titleLines[1]}
            </h1>
            <p>{t.lead}</p>
          </div>
          <img
            className="page-hero-photo page-hero-photo--path"
            src="/images/tpl/sky-prayer-flags.jpg"
            alt={t.heroImageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wrap content">
        <section>
          <h2>{t.laityTitle}</h2>
          <p>{t.laityBody}</p>
        </section>
        <section>
          <h2>{t.shedraTitle}</h2>
          <p>{t.shedraBody}</p>
          <Link className="text-link" href={href(t.shedraLink.href)}>
            {t.shedraLink.label} <span aria-hidden="true">→</span>
          </Link>
        </section>
        <section>
          <h2>{t.studentTitle}</h2>
          <p>{t.studentParas[0]}</p>
          <p>{t.studentParas[1]}</p>
          <p>
            <Link className="text-link" href={href(t.courseLink.href)}>
              {t.courseLink.label} <span aria-hidden="true">→</span>
            </Link>
          </p>
          <Link className="text-link" href={href(t.links[0].href)}>
            {t.links[0].label} <span aria-hidden="true">→</span>
          </Link>
          {"　"}
          <Link className="text-link" href={href(t.links[1].href)}>
            {t.links[1].label} <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
