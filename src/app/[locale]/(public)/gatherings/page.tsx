import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import {
  EntryList,
  EntryRow,
  NoteBlock,
  PageHeading,
  SectionHeading,
  ctaButton,
} from "@/components/public/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.gatheringsTitle,
    description: dict.metadata?.gatheringsDescription,
  };
}

export default async function GatheringsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const sections = [
    {
      title: dict.gatherings?.meditationTitle,
      description: dict.gatherings?.meditationDesc,
    },
    {
      title: dict.gatherings?.studyTitle,
      description: dict.gatherings?.studyDesc,
    },
    {
      title: dict.gatherings?.communityTitle,
      description: dict.gatherings?.communityDesc,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.gatherings?.description}>{dict.gatherings?.title}</PageHeading>

      <SectionHeading className="mt-14">{dict.gatherings?.whatToExpect}</SectionHeading>

      <EntryList className="mt-8">
        {sections.map((item) => (
          <EntryRow key={item.title} headingAs="h3" title={item.title} description={item.description} />
        ))}
      </EntryList>

      <NoteBlock className="mt-14">
        <p className="leading-loose text-charcoal-600">{dict.gatherings?.noGatherings}</p>
        <Link href={`/${locale}/events`} className={`mt-5 ${ctaButton}`}>
          {dict.common?.events}
        </Link>
      </NoteBlock>
    </div>
  );
}
