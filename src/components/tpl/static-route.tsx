import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { TplSimplePage, type TplPage } from "./simple-page";

// Builds the page component and metadata for a static template v1 page whose
// copy is a { ja, en } pair of TplPage objects.

type Props = { params: Promise<{ locale: string }> };
export type TplPageCopy = Record<Locale, TplPage>;

export function tplStaticMetadata(copy: TplPageCopy) {
  return async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    if (!isValidLocale(locale)) return {};
    return { title: copy[locale].hero.titleLines.join("") };
  };
}

export function tplStaticPage(copy: TplPageCopy) {
  return async function TplStaticPage({ params }: Props) {
    const { locale } = await params;
    if (!isValidLocale(locale)) notFound();
    return <TplSimplePage locale={locale} page={copy[locale]} />;
  };
}
