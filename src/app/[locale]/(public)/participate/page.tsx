import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedEvents } from "@/server/queries/events";
import { TplSimplePage } from "@/components/tpl/simple-page";
import {
  participateCopy,
  participateStrings,
} from "@/content/tpl/participate-index";

// Template v1 site/participate.html, with #upcoming bound to the published
// public events (getPublishedEvents, upcoming only).

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = participateStrings(locale);
  return { title: t.title, description: t.lead };
}

const MAX_EVENTS = 6;

function eventDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: locale === "en" ? "short" : "long",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

export default async function ParticipatePage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const [events, dict] = await Promise.all([
    getPublishedEvents(),
    getDictionary(locale),
  ]);
  const shown = events
    .filter((e) => locale === "ja" || e.titleEn)
    .slice(0, MAX_EVENTS);

  const list =
    shown.length > 0 ? (
      <>
        <ul className="related" data-tpl-extra="">
          {shown.map((e) => {
            const slug = locale === "en" && e.slugEn ? e.slugEn : e.slugJa;
            const title = locale === "en" ? e.titleEn : e.titleJa;
            return (
              <li key={e.id}>
                <Link className="text-link" href={`/${locale}/events/${slug}`}>
                  <time dateTime={e.startsAt.toISOString()}>
                    {eventDate(e.startsAt, locale)}
                  </time>
                  {locale === "en" ? " " : "　"}
                  {title} <span aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p data-tpl-extra="">
          <Link className="text-link" href={`/${locale}/events`}>
            {dict.events.title} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </>
    ) : null;

  return <TplSimplePage locale={locale} page={participateCopy(locale, list)} />;
}
