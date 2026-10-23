import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { PageHeading, ctaButton } from "@/components/public/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.prayerRequestsTitle,
    description: dict.metadata?.prayerRequestsDescription,
  };
}

export default async function PrayerRequestsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.prayerRequests?.description}>{dict.prayerRequests?.title}</PageHeading>

      <div className="mt-14 border-t border-charcoal-200 pt-12">
        <h2 className="text-xl font-semibold tracking-heading text-charcoal-900 sm:text-2xl">
          {dict.prayerRequests?.howItWorks}
        </h2>
        <p className="mt-4 leading-loose text-charcoal-600">
          {dict.prayerRequests?.howItWorksDesc}
        </p>
      </div>

      <div className="mt-14 border-t border-charcoal-200 pt-12">
        <h2 className="text-xl font-semibold tracking-heading text-charcoal-900 sm:text-2xl">
          {dict.prayerRequests?.submitTitle}
        </h2>
        <p className="mt-4 leading-loose text-charcoal-600">
          {dict.prayerRequests?.submitDesc}
        </p>
        <Link
          href={`/${locale}/donate`}
          className={`mt-6 ${ctaButton}`}
        >
          {dict.common?.donate}
        </Link>
      </div>
    </div>
  );
}
