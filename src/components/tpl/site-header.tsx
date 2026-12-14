import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { LanguageSwitcher } from "@/components/public/language-switcher";
import { AdminLink } from "@/components/public/admin-link";
import { SiteSearch } from "@/components/public/site-search";
import { TplNav, type TplNavItem } from "./nav";

export function tplNavItems(locale: Locale, dict: Dictionary) {
  const t = dict.tpl;
  const l = (path: string) => `/${locale}${path}`;
  const primary: TplNavItem[] = [
    { label: t.start, href: l("/start") },
    { label: t.wisdom, href: l("/teachings") },
    { label: t.participate, href: l("/participate") },
    { label: t.training, href: l("/lineage-training") },
    { label: t.path, href: l("/path") },
  ];
  const about: TplNavItem[] = [
    { label: t.about, href: l("/about") },
    { label: t.aboutVision, href: l("/about#vision") },
    { label: t.aboutSangha, href: l("/about#sangha") },
    { label: t.aboutTeachers, href: l("/teachers") },
    { label: t.aboutCenters, href: l("/about#centers") },
  ];
  return { primary, about };
}

/**
 * Public site header in the template v1 design: skip link, wordmark and
 * menus as in the template, plus one addition, the utility row. It holds
 * the functional routes the template has no place for: language, search,
 * calendar, store, contact, donate, the member portal, and the staff
 * dashboard link.
 */
export function TplSiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.tpl;
  const c = dict.common;
  const { primary, about } = tplNavItems(locale, dict);
  const l = (path: string) => `/${locale}${path}`;

  // The legal name leads on /ja, as in the template. On /en the English name
  // leads and the legal name follows, the same pairing the site already used.
  const [mainName, mainLang, subName, subLang] =
    locale === "ja"
      ? [c.siteNameLegal, "ja", c.siteName, "en"]
      : [c.siteName, "en", c.siteNameLegal, "ja"];

  return (
    <div className="tpl tpl-shell">
      <a className="skip" href="#content">
        {t.skipToContent}
      </a>
      <div className="tpl-utility">
        <div className="wrap">
          <nav aria-label={t.utilityMenu}>
            <ul>
              <li>
                <LanguageSwitcher locale={locale} className="" />
              </li>
              <li>
                <Link href={l("/events")}>{c.calendar}</Link>
              </li>
              <li>
                <Link href={l("/shop")}>{c.storeAndPublications}</Link>
              </li>
              <li>
                <Link href={l("/contact")}>{c.contact}</Link>
              </li>
              <li>
                <Link href={l("/members")}>{dict.members.nav.portal}</Link>
              </li>
              <li>
                <Link className="tpl-utility-strong" href={l("/donate")}>
                  {c.donate}
                </Link>
              </li>
              <li>
                <AdminLink label={c.adminDashboard} />
              </li>
            </ul>
          </nav>
          <SiteSearch
            locale={locale}
            labels={{
              label: dict.search.label,
              placeholder: dict.search.placeholder,
              submit: dict.search.submit,
            }}
            triggerClassName="tpl-search-trigger"
          />
        </div>
      </div>
      <header>
        <div className="wrap">
          <Link className="brand wordmark" href={l("")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> keeps the template's exact markup and box */}
            <img src="/images/tpl/logo.png" alt="" width={46} height={46} />
            <span className="wordmark-text">
              <span lang={mainLang}>{mainName}</span>
              <small lang={subLang}>{subName}</small>
            </span>
          </Link>
          <TplNav
            primary={primary}
            about={about}
            labels={{ mainMenu: t.mainMenu, menu: t.menu, about: t.about }}
          />
        </div>
      </header>
    </div>
  );
}
