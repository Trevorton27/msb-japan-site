import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { DonationForm } from "@/components/public/donation-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.donate.title} — MSB Japan`,
    description: dict.donate.description,
  };
}

export default async function DonatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const d = dict.donate;

  return (
    <div className="bg-ivory-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <span aria-hidden className="mx-auto mb-6 block h-px w-12 bg-gold-500" />
          <h1 className="text-3xl font-semibold tracking-heading-wide text-navy-800 sm:text-4xl">
            {d.title}
          </h1>
          <p className="mx-auto mt-5 max-w-md leading-loose text-charcoal-600">{d.description}</p>
        </div>

        <DonationForm locale={locale} dict={d} />
      </div>
    </div>
  );
}
