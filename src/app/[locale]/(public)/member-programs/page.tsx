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
    title: dict.metadata?.memberProgramsTitle,
    description: dict.metadata?.memberProgramsDescription,
  };
}

export default async function MemberProgramsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const sections = [
    {
      title: dict.memberPrograms?.studyTitle,
      description: dict.memberPrograms?.studyDesc,
    },
    {
      title: dict.memberPrograms?.practiceTitle,
      description: dict.memberPrograms?.practiceDesc,
    },
    {
      title: dict.memberPrograms?.mentorTitle,
      description: dict.memberPrograms?.mentorDesc,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.memberPrograms?.description}>{dict.memberPrograms?.title}</PageHeading>

      <section className="mt-14">
        <SectionHeading>{dict.memberPrograms?.aboutTitle}</SectionHeading>
        <p className="mt-4 leading-loose text-charcoal-600">{dict.memberPrograms?.aboutDesc}</p>
      </section>

      <EntryList className="mt-8">
        {sections.map((item) => (
          <EntryRow key={item.title} headingAs="h3" title={item.title} description={item.description} />
        ))}
      </EntryList>

      <NoteBlock className="mt-14">
        <p className="leading-loose text-charcoal-600">{dict.memberPrograms?.noPrograms}</p>
        <Link href={`/${locale}/contact`} className={`mt-5 ${ctaButton}`}>
          {dict.common?.contact}
        </Link>
      </NoteBlock>
    </div>
  );
}
