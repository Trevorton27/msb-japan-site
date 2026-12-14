"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type TplNavItem = { label: string; href: string };
export type TplNavLabels = { mainMenu: string; menu: string; about: string };

/**
 * The template's desktop and mobile menus. They mirror the template markup
 * (`.site-menu.desktop-menu`, `details.site-menu.mobile-menu`): menus open
 * and close with native <details> elements, so they work without JavaScript
 * and with the keyboard. The only scripting is progressive enhancement:
 * marking the current page and closing an open menu on outside click,
 * Escape, or navigation.
 */
export function TplNav({
  primary,
  about,
  labels,
}: {
  primary: TplNavItem[];
  about: TplNavItem[];
  labels: TplNavLabels;
}) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  // Close any open menu after navigating to another page. Skip the first
  // render, so a menu opened before hydration finishes stays open.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    rootRef.current?.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
  }, [pathname]);

  useEffect(() => {
    function closeAll(except?: Node | null) {
      rootRef.current?.querySelectorAll("details[open]").forEach((d) => {
        if (!except || !d.contains(except)) d.removeAttribute("open");
      });
    }
    function onPointerDown(e: PointerEvent) {
      closeAll(e.target as Node);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      const open = rootRef.current?.querySelector<HTMLDetailsElement>("details[open]");
      if (!open) return;
      open.removeAttribute("open");
      open.querySelector<HTMLElement>("summary")?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // A link is current when it is this page; anchor links (about#vision) never are.
  const current = (href: string) => (!href.includes("#") && href === pathname ? "page" : undefined);

  const link = (item: TplNavItem) => (
    <li key={item.href}>
      <Link href={item.href} aria-current={current(item.href)}>
        {item.label}
      </Link>
    </li>
  );

  return (
    <div ref={rootRef} style={{ display: "contents" }}>
      <nav className="site-menu desktop-menu" aria-label={labels.mainMenu}>
        <ul className="menu-root">
          {primary.map(link)}
          <li>
            <details>
              <summary>{labels.about}</summary>
              <ul className="submenu">{about.map(link)}</ul>
            </details>
          </li>
        </ul>
      </nav>
      <details className="site-menu mobile-menu">
        <summary>{labels.menu}</summary>
        <nav aria-label={labels.mainMenu}>
          <ul className="menu-root">{primary.map(link)}</ul>
          <ul className="mobile-about">{about.map(link)}</ul>
        </nav>
      </details>
    </div>
  );
}
