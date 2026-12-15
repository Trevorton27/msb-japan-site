import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { trainingCopy } from "@/content/tpl/path";

// Template v1 "系譜オンライントレーニング" page (site/lineage-training.html).

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return { title: trainingCopy(locale).title };
}

export default async function LineageTrainingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = trainingCopy(locale as Locale);
  const href = (path: string) => `/${locale}${path}`;

  return (
    <div className="tpl">
      <div className="hero page-hero">
        <div className="wrap page-hero-grid">
          <div>
            <h1>{t.title}</h1>
            <p>{t.lead}</p>
          </div>
          <img
            className="page-hero-photo"
            src="/images/tpl/teaching.jpg"
            alt={t.heroImageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wrap content">
        <section>
          <h2>{t.methodTitle}</h2>
          <p>{t.methodBody}</p>
        </section>
        <section id="courses">
          <h2>{t.coursesTitle}</h2>
          {t.courses.map((c) => (
            <div key={c.id} id={c.id}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              {c.link && (
                <p>
                  <Link className="text-link" href={href(c.link.href)}>
                    {c.link.label} <span aria-hidden="true">→</span>
                  </Link>
                </p>
              )}
            </div>
          ))}
        </section>
        <section>
          <h2>{t.interestTitle}</h2>
          <p>{t.interestBody}</p>
          <ul className="related">
            {t.links.map((l) => (
              <li key={l.href}>
                <Link className="text-link" href={href(l.href)}>
                  {l.label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
