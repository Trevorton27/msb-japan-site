import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { TplSiteHeader } from "@/components/tpl/site-header";
import { TplSiteFooter } from "@/components/tpl/site-footer";

// Serve public pages from the cache and re-render in the background at most
// once a minute. Most admin actions don't revalidatePath the public routes,
// so this bounds how long an edit takes to appear.
export const revalidate = 60;

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = await getDictionary(locale as Locale);

  return (
    <>
      <TplSiteHeader locale={locale as Locale} dict={dict} />
      <main id="content" className="tpl-tokens flex-1">
        {children}
      </main>
      <TplSiteFooter locale={locale as Locale} dict={dict} />
    </>
  );
}
