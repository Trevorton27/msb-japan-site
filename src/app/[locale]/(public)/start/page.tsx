import Link from "next/link";
import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import {
  EditorialSection,
  EntryList,
  EntryRow,
  PageHeading,
  SectionHeading,
  ctaButton,
  prose,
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
    title: dict.metadata?.startTitle,
    description: dict.metadata?.startDescription,
  };
}

export default async function StartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const offerings = [
    {
      title: dict.start?.meditationTitle,
      desc: dict.start?.meditationDesc,
    },
    {
      title: dict.start?.studyGroupTitle,
      desc: dict.start?.studyGroupDesc,
    },
    {
      title: dict.start?.retreatTitle,
      desc: dict.start?.retreatDesc,
    },
  ];

  const steps = [
    { title: dict.start?.step1Title, desc: dict.start?.step1Desc },
    { title: dict.start?.step2Title, desc: dict.start?.step2Desc },
    { title: dict.start?.step3Title, desc: dict.start?.step3Desc },
  ];

  const faqs = [
    { q: dict.start?.faq1Q, a: dict.start?.faq1A },
    { q: dict.start?.faq2Q, a: dict.start?.faq2A },
    { q: dict.start?.faq3Q, a: dict.start?.faq3A },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      {/* Intro */}
      <PageHeading lead={dict.start?.subtitle}>{dict.start?.title}</PageHeading>
      <p className={prose}>{dict.start?.intro}</p>

      {/* What We Offer */}
      <EditorialSection>
        <SectionHeading>{dict.start?.whatWeOffer}</SectionHeading>
        <EntryList className="mt-8">
          {offerings.map((item) => (
            <EntryRow key={item.title} headingAs="h3" title={item.title} description={item.desc} />
          ))}
        </EntryList>
      </EditorialSection>

      {/* How to Start */}
      <EditorialSection>
        <SectionHeading>{dict.start?.howToStart}</SectionHeading>
        <div className="mt-6 space-y-6">
          {steps.map((step, i) => (
            <div key={step.title} className="flex gap-4">
              <div className="w-8 shrink-0 border-t border-gold-500 pt-1 font-heading text-lg text-gold-700">
                {i + 1}
              </div>
              <div>
                <h3 className="font-heading text-lg font-medium tracking-heading text-charcoal-900">
                  {step.title}
                </h3>
                <p className="mt-1 leading-loose text-charcoal-600">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href={`/${locale}/events`} className={ctaButton}>
            {dict.common?.events}
          </Link>
          <Link
            href={`/${locale}/contact`}
            className="rounded-sm border border-charcoal-200 px-6 py-3 text-sm tracking-wide text-charcoal-900 transition-colors hover:border-gold-500"
          >
            {dict.common?.contact}
          </Link>
        </div>
      </EditorialSection>

      {/* FAQ */}
      <EditorialSection>
        <SectionHeading>{dict.start?.faq}</SectionHeading>
        <EntryList className="mt-8">
          {faqs.map((faq) => (
            <EntryRow key={faq.q} headingAs="h3" title={faq.q} description={faq.a} />
          ))}
        </EntryList>
      </EditorialSection>
    </div>
  );
}
