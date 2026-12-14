import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/**
 * Public site footer in the template v1 design. The template's credit line
 * (a link to the old site plus a "production preview" note, which is not
 * site copy) is replaced by the site's existing footer links and copyright,
 * set in the same `.photo-credit` style.
 */
export function TplSiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.common;
  const f = dict.footer;
  const [mainName, mainLang, subName, subLang] =
    locale === "ja"
      ? [c.siteNameLegal, "ja", c.siteName, "en"]
      : [c.siteName, "en", c.siteNameLegal, "ja"];

  const links = [
    { label: f.organizationInfo, href: `/${locale}/organization-info` },
    { label: f.bylaws, href: `/${locale}/bylaws` },
    { label: f.privacyLink, href: `/${locale}/privacy` },
  ];

  return (
    <div className="tpl tpl-shell">
      <footer>
        <div className="wrap">
          <Link className="footer-name" href={`/${locale}`} lang={mainLang}>
            {mainName}
          </Link>
          <p className="footer-name-en" lang={subLang}>
            {subName}
          </p>
          <p className="photo-credit">
            {links.map((link) => (
              <span key={link.href}>
                <Link href={link.href}>{link.label}</Link>
                {" · "}
              </span>
            ))}
            <a href="https://www.mangalashribhuti.org" target="_blank" rel="noopener noreferrer">
              {f.msbMainSite}
            </a>
          </p>
          <p className="photo-credit">&copy; {f.copyright}</p>
        </div>
      </footer>
    </div>
  );
}
