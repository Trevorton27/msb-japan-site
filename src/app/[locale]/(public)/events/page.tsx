import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { getPublishedEvents } from "@/server/queries/events";
import { EntryList, EntryRow, MetaList, PageHeading, SectionHeading } from "@/components/public/editorial";
import { EventFilters } from "@/components/public/event-filters";
import { EventsViewToggle } from "@/components/public/events-view-toggle";
import { EventCalendar } from "@/components/public/event-calendar";
import type { EventMode } from "@prisma/client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.eventsTitle,
    description: dict.metadata?.eventsDescription,
  };
}

export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);
  const query = await searchParams;

  const mode = query.mode as EventMode | undefined;
  const beginnerFriendly = query.beginner === "true" ? true : undefined;
  const view = query.view ?? "list";

  const events = await getPublishedEvents({ mode, beginnerFriendly });

  const modeLabels: Record<string, string> = {
    IN_PERSON: dict.events?.inPerson ?? "In Person",
    ONLINE: dict.events?.online ?? "Online",
    HYBRID: dict.events?.hybrid ?? "Hybrid",
  };

  const priceLabels: Record<string, string> = {
    FREE: dict.events?.free ?? "Free",
    DONATION: dict.events?.donation ?? "Donation",
    SLIDING_SCALE: dict.events?.slidingScale ?? "Sliding Scale",
  };

  const calendarEvents = events.map((event) => {
    const slug =
      locale === "en" && event.slugEn ? event.slugEn : event.slugJa;
    const title =
      locale === "en" && event.titleEn ? event.titleEn : event.titleJa;
    return {
      id: event.id,
      title,
      href: `/${locale}/events/${slug}`,
      startsAt: event.startsAt.toISOString(),
      mode: event.mode,
      beginnerFriendly: event.beginnerFriendly,
    };
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.events.description}>{dict.events?.title}</PageHeading>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <EventFilters
          locale={locale}
          labels={{
            allModes: dict.events?.allModes ?? "All",
            filterMode: dict.events?.filterMode,
            online: dict.events?.online ?? "Online",
            inPerson: dict.events?.inPerson ?? "In Person",
            hybrid: dict.events?.hybrid ?? "Hybrid",
            filterBeginner: dict.events?.filterBeginner ?? "Beginner Friendly",
          }}
        />
        <EventsViewToggle
          locale={locale}
          labels={{
            list: dict.events?.viewList ?? "List",
            calendar: dict.events?.viewCalendar ?? "Calendar",
          }}
        />
      </div>

      {view === "calendar" ? (
        <section className="mt-8">
          <EventCalendar
            events={calendarEvents}
            locale={locale}
            labels={{
              today: dict.events?.today ?? "Today",
            }}
          />
        </section>
      ) : (
        <section className="mt-8">
          <SectionHeading>{dict.events?.upcoming}</SectionHeading>

          {events.length === 0 ? (
            <div className="mt-4">
              <p className="text-charcoal-500">{dict.events?.noUpcoming}</p>
              <p className="mt-2 text-sm text-charcoal-500">
                {dict.events?.checkBack}
              </p>
            </div>
          ) : (
            <EntryList className="mt-6">
              {events.map((event) => {
                const slug = locale === "en" && event.slugEn ? event.slugEn : event.slugJa;
                const title = locale === "en" && event.titleEn ? event.titleEn : event.titleJa;
                const desc =
                  locale === "en" && event.descriptionEn
                    ? event.descriptionEn
                    : event.descriptionJa;

                return (
                  <EntryRow
                    key={event.id}
                    headingAs="h3"
                    href={`/${locale}/events/${slug}`}
                    title={title}
                    meta={
                      <span className="flex flex-col gap-1.5">
                        <MetaList
                          items={[
                            modeLabels[event.mode] ?? event.mode,
                            event.beginnerFriendly && dict.events?.beginnerFriendly,
                            event.priceType === "FIXED" && event.priceAmount
                              ? `¥${event.priceAmount.toLocaleString()}`
                              : (priceLabels[event.priceType] ?? event.priceType),
                          ]}
                        />
                        <span>
                          <span className="text-charcoal-800">
                            {event.startsAt.toLocaleDateString(
                              locale === "ja" ? "ja-JP" : "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                weekday: "short",
                              }
                            )}
                          </span>
                          {event.venue && (
                            <span className="ml-2">
                              {locale === "en" && event.venue.nameEn
                                ? event.venue.nameEn
                                : event.venue.nameJa}
                            </span>
                          )}
                        </span>
                      </span>
                    }
                    description={desc && <span className="line-clamp-2">{desc}</span>}
                  />
                );
              })}
            </EntryList>
          )}
        </section>
      )}
    </div>
  );
}
