import { Fragment } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { aboutCopy } from "@/content/tpl/about";

// Template v1 about page (site/about.html). Anchors #vision, #sangha and
// #centers are linked from the header's About menu.

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.aboutTitle,
    description: dict.metadata?.aboutDescription,
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const t = aboutCopy(locale as Locale);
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
            className="page-hero-photo page-hero-photo--about"
            src="/images/tpl/about-msbj.jpg"
            alt={t.heroImageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wrap content">
        <section id="vision">
          <h2>{t.visionTitle}</h2>
          <figure className="vision-quote">
            <blockquote>
              <p>
                {t.visionQuote.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </p>
            </blockquote>
            <figcaption>{t.visionQuoteBy}</figcaption>
          </figure>
          {t.visionParas.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
        <section>
          <h2>{t.studyTitle}</h2>
          {t.studyParas.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
        <section id="sangha">
          <h2>{t.sanghaTitle}</h2>
          <h3>{t.sanghaMotto}</h3>
          {t.sanghaParas.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <blockquote>
            <p>{t.sanghaQuote}</p>
          </blockquote>
          <ul className="related">
            {t.sanghaLinks.map((l) => (
              <li key={l.href}>
                <Link href={href(l.href)}>
                  {l.label} <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section id="about-msbj">
          <h2>{t.historyTitle}</h2>
          <p>
            {t.historyFounded.before}
            <a href="http://www.mangalashribhuti.org">
              {t.historyFounded.link}
            </a>
            {t.historyFounded.after}
          </p>
          <p>{t.historyPara}</p>
          <ul className="related">
            {t.historyLinks.map((l) => (
              <li key={l.href}>
                <Link className="text-link" href={href(l.href)}>
                  {l.label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section id="centers">
          <h2>{t.centersTitle}</h2>
          <div className="portrait-grid centers">
            {t.centers.map((c) => (
              <article key={c.name}>
                <img src={c.img} alt={c.alt} loading="lazy" />
                <h3>{c.name}</h3>
                <p className="center-location">{c.location}</p>
                <p>{c.body}</p>
                <p>{c.meaning}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
