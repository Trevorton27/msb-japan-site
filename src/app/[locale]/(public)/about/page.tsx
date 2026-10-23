import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { IconNavList, PageHeading } from "@/components/public/editorial";
import {
  LampIcon,
  LotusIcon,
  MountainsIcon,
  SanghaIcon,
  ScrollIcon,
  TempleIcon,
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
    title: dict.metadata?.aboutTitle,
    description: dict.metadata?.aboutDescription,
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);
  const c = dict.common;
  const a = dict.about;

  const sections = [
    { title: c.vision, description: [a.visionLead], href: `/${locale}/vision#vision`, icon: <LotusIcon /> },
    {
      title: c.visionForJapan,
      description: [a.visionForJapanLead],
      href: `/${locale}/vision#japan`,
      icon: <MountainsIcon />,
    },
    { title: c.sangha, description: [a.sanghaLead], href: `/${locale}/vision#sangha`, icon: <SanghaIcon /> },
    {
      title: c.ourCenters,
      description: [...a.centersList, a.centersReference],
      href: `/${locale}/centres`,
      icon: <TempleIcon />,
    },
    {
      title: c.supportAndDonations,
      description: [a.supportText],
      href: `/${locale}/donate`,
      icon: <LampIcon />,
    },
    {
      title: c.organizationOverview,
      description: [a.organizationLead],
      href: `/${locale}/organization-info`,
      icon: <ScrollIcon />,
    },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading>{a.title}</PageHeading>
      <IconNavList items={sections} className="mt-10" />
    </div>
  );
}
