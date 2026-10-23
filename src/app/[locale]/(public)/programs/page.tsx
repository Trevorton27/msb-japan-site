import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import {
  ArrowLink,
  EditorialSection,
  IconNavList,
  PageHeading,
  PullQuote,
  SectionHeading,
  prose,
} from "@/components/public/editorial";
import {
  FishIcon,
  LampIcon,
  MeditatorIcon,
  SanghaIcon,
  ScreenIcon,
} from "@/components/public/line-icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.programsTitle,
    description: dict.metadata?.programsDescription,
  };
}

export default async function ProgramsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);
  const t = dict.programs;

  const h3 = "mt-8";
  const sectionNav = [
    { title: t.teachingsRetreatsTitle, href: "#teachings-retreats", icon: <MeditatorIcon /> },
    { title: t.inPersonTitle, href: "#in-person", icon: <SanghaIcon /> },
    { title: t.onlineCourseTitle, href: "#online-lineage-course", icon: <ScreenIcon /> },
    { title: t.tsokTitle, href: "#tsok", icon: <LampIcon /> },
    { title: t.compassionateTitle, href: "#compassionate-activity", icon: <FishIcon /> },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading>{t.title}</PageHeading>
      <PullQuote className="mt-10">{t.quote}</PullQuote>
      <p className="mt-8 leading-loose text-charcoal-600">{t.intro}</p>

      <nav aria-label={t.title} className="mt-12">
        <IconNavList items={sectionNav} />
      </nav>

      <EditorialSection id="teachings-retreats">
        <SectionHeading>{t.teachingsRetreatsTitle}</SectionHeading>
        <SectionHeading as="h3" className={h3}>{t.annualTeachingTitle}</SectionHeading>
        {t.annualTeachingText.map((p) => (
          <p key={p} className={prose}>
            {p}
          </p>
        ))}
      </EditorialSection>

      <EditorialSection id="in-person">
        <SectionHeading>{t.inPersonTitle}</SectionHeading>
        <SectionHeading as="h3" className={h3}>{t.studyGroupTitle}</SectionHeading>
        <p className={prose}>{t.studyGroupText}</p>
        <SectionHeading as="h3" className={h3}>{t.retreatTitle}</SectionHeading>
        <p className={prose}>{t.retreatText}</p>
      </EditorialSection>

      <EditorialSection id="online-lineage-course">
        <SectionHeading>{t.onlineCourseTitle}</SectionHeading>
        {t.onlineCourseText.map((p) => (
          <p key={p} className={prose}>
            {p}
          </p>
        ))}
      </EditorialSection>

      <EditorialSection id="tsok">
        <SectionHeading>{t.tsokTitle}</SectionHeading>
        <p className={prose}>{t.tsokText}</p>
      </EditorialSection>

      <EditorialSection id="compassionate-activity">
        <SectionHeading>{t.compassionateTitle}</SectionHeading>
        <SectionHeading as="h3" className={h3}>{t.lifeReleaseTitle}</SectionHeading>
        <p className={prose}>{t.lifeReleaseText}</p>
        <p className="mt-4 leading-loose text-charcoal-800">{t.lifeReleaseDonation}</p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <ArrowLink href={`/${locale}/life-release`}>{dict.common.learnMore}</ArrowLink>
          <ArrowLink href={`/${locale}/events`}>{dict.common.calendar}</ArrowLink>
        </div>
      </EditorialSection>
    </div>
  );
}
