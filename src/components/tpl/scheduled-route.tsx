import Link from "next/link";
import { notFound } from "next/navigation";
import type { TplPageCopy } from "@/components/tpl/static-route";
import { TplSimplePage, type TplBlock } from "@/components/tpl/simple-page";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedEvents } from "@/server/queries/events";

export function tplScheduledPage(
  copy: TplPageCopy,
  seriesSlug: string,
  sectionId: string
) {
  return async function ScheduledPage({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }) {
    const { locale } = await params;
    if (!isValidLocale(locale)) notFound();

    const [events, dict] = await Promise.all([
      getPublishedEvents({ seriesSlug }),
      getDictionary(locale),
    ]);
    const upcoming = events.filter(
      (event) => locale === "ja" || (event.titleEn && event.slugEn)
    );
    const dateFormatter = new Intl.DateTimeFormat(
      locale === "ja" ? "ja-JP" : "en-US",
      {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }
    );

    const timeFormatter = new Intl.DateTimeFormat(
      locale === "ja" ? "ja-JP" : "en-US",
      {
        timeZone: "Asia/Tokyo",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }
    );
    const dayFormatter = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const schedule: TplBlock = {
      kind: "node",
      node: (
        <div className="program-schedule" id="schedule" data-tpl-extra="">
          <h3>{dict.events.upcoming}</h3>
          {upcoming.length === 0 ? (
            <p>{dict.events.noUpcoming}</p>
          ) : (
            <ul className="program-event-list">
              {upcoming.map((event) => (
                <li key={event.id}>
                  <div>
                    <time dateTime={event.startsAt.toISOString()}>
                      {dateFormatter.format(event.startsAt)}
                    </time>
                    {" – "}
                    <time dateTime={event.endsAt.toISOString()}>
                      {dayFormatter.format(event.startsAt) ===
                      dayFormatter.format(event.endsAt)
                        ? timeFormatter.format(event.endsAt)
                        : dateFormatter.format(event.endsAt)}
                    </time>
                  </div>
                  <Link
                    className="text-link"
                    href={`/${locale}/events/${locale === "ja" ? event.slugJa : event.slugEn}`}
                  >
                    {locale === "ja" ? event.titleJa : event.titleEn}{" "}
                    <span aria-hidden="true">→</span>
                  </Link>
                  {event.venue &&
                    (locale === "ja"
                      ? event.venue.nameJa
                      : event.venue.nameEn) && (
                      <span>
                        {locale === "ja"
                          ? event.venue.nameJa
                          : event.venue.nameEn}
                      </span>
                    )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
    };

    const page = copy[locale];
    return (
      <TplSimplePage
        locale={locale}
        page={{
          ...page,
          sections: page.sections.map((section) => {
            if (section.id !== sectionId) return section;
            const linkIndex = section.blocks.findIndex(
              (block) => block.kind !== "p"
            );
            const index = linkIndex < 0 ? section.blocks.length : linkIndex;
            return {
              ...section,
              blocks: [
                ...section.blocks.slice(0, index),
                schedule,
                ...section.blocks.slice(index),
              ],
            };
          }),
        }}
      />
    );
  };
}
