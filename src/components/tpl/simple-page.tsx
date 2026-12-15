import { Fragment } from "react";
import Link from "next/link";

// Renders the template v1 "page hero + sections" layout from typed copy, with
// the same markup as the template HTML, so its scoped CSS applies unchanged.
// Used by the static template pages; copy lives in src/content/tpl/*.ts.

export type TplLink = { label: string; href: string };
export type TplInline = string | TplLink | { br: true };
export type TplBlock =
  // empty: data-dependent empty-state text (data-tpl-empty, visual exception 9)
  | { kind: "p"; parts: TplInline[]; className?: string; empty?: boolean }
  | { kind: "link"; link: TplLink; back?: boolean } // <p><a class="text-link">…</a></p>
  | { kind: "related"; links: TplLink[]; plain?: boolean } // ul.related; plain = no text-link class, ↗
  | { kind: "links"; links: TplLink[]; sep: string } // bare a.text-link run, no <p>
  | { kind: "node"; node: React.ReactNode } // data-bound content rendered by the route
  | { kind: "h3"; text: string }
  | { kind: "quote"; text: string }
  | {
      kind: "img";
      src: string;
      alt: string;
      width?: number;
      height?: number;
      className?: string;
      lazy?: boolean;
    };
export type TplSection = {
  id?: string;
  title?: string;
  className?: string;
  ariaLabel?: string;
  blocks: TplBlock[];
};
export type TplHero = {
  titleLines: string[];
  lead?: string;
  image?: { src: string; alt: string; className?: string };
};
export type TplPage = {
  hero: TplHero;
  sections: TplSection[];
  after?: TplBlock[];
};

const isExternal = (href: string) => /^https?:\/\//.test(href);

function TplA({
  locale,
  link,
  className,
  children,
}: {
  locale: string;
  link: TplLink;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternal(link.href)) {
    return (
      <a className={className} href={link.href}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={`/${locale}${link.href}`}>
      {children}
    </Link>
  );
}

function Inline({ locale, parts }: { locale: string; parts: TplInline[] }) {
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>{part}</Fragment>
        ) : "br" in part ? (
          <br key={i} />
        ) : (
          <TplA key={i} locale={locale} link={part}>
            {part.label}
          </TplA>
        )
      )}
    </>
  );
}

export function TplBlocks({
  locale,
  blocks,
}: {
  locale: string;
  blocks: TplBlock[];
}) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "p":
            return (
              <p
                key={i}
                className={b.className}
                data-tpl-empty={b.empty ? "" : undefined}
              >
                <Inline locale={locale} parts={b.parts} />
              </p>
            );
          case "link":
            return (
              <p key={i}>
                <TplA locale={locale} link={b.link} className="text-link">
                  {b.back ? (
                    <>
                      <span aria-hidden="true">←</span> {b.link.label}
                    </>
                  ) : (
                    <>
                      {b.link.label} <span aria-hidden="true">→</span>
                    </>
                  )}
                </TplA>
              </p>
            );
          case "related":
            return (
              <ul key={i} className="related">
                {b.links.map((l) => (
                  <li key={l.href}>
                    <TplA
                      locale={locale}
                      link={l}
                      className={b.plain ? undefined : "text-link"}
                    >
                      {l.label}{" "}
                      <span aria-hidden="true">{b.plain ? "↗" : "→"}</span>
                    </TplA>
                  </li>
                ))}
              </ul>
            );
          case "links":
            return (
              <Fragment key={i}>
                {b.links.map((l, j) => (
                  <Fragment key={l.href}>
                    {j > 0 && b.sep}
                    <TplA locale={locale} link={l} className="text-link">
                      {l.label} <span aria-hidden="true">→</span>
                    </TplA>
                  </Fragment>
                ))}
              </Fragment>
            );
          case "node":
            return <Fragment key={i}>{b.node}</Fragment>;
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "quote":
            return (
              <blockquote key={i}>
                <p>{b.text}</p>
              </blockquote>
            );
          case "img":
            return (
              <img
                key={i}
                className={b.className}
                src={b.src}
                alt={b.alt}
                width={b.width}
                height={b.height}
                loading={b.lazy ? "lazy" : undefined}
              />
            );
        }
      })}
    </>
  );
}

export function TplPageHero({ hero }: { hero: TplHero }) {
  const title = (
    <h1>
      {hero.titleLines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </h1>
  );
  if (!hero.image) {
    return (
      <div className="hero page-hero">
        <div className="wrap">
          {title}
          {hero.lead && <p>{hero.lead}</p>}
        </div>
      </div>
    );
  }
  return (
    <div className="hero page-hero">
      <div className="wrap page-hero-grid">
        <div>
          {title}
          {hero.lead && <p>{hero.lead}</p>}
        </div>
        <img
          className={["page-hero-photo", hero.image.className]
            .filter(Boolean)
            .join(" ")}
          src={hero.image.src}
          alt={hero.image.alt}
          fetchPriority="high"
        />
      </div>
    </div>
  );
}

export function TplSimplePage({
  locale,
  page,
  children,
}: {
  locale: string;
  page: TplPage;
  children?: React.ReactNode;
}) {
  // Blocks after the sections (e.g. a back link) go in page.after.
  return (
    <div className="tpl">
      <TplPageHero hero={page.hero} />
      <div className="wrap content">
        {page.sections.map((s, i) => (
          <section
            key={s.id ?? i}
            id={s.id}
            className={s.className}
            aria-label={s.ariaLabel}
          >
            {s.title && <h2>{s.title}</h2>}
            <TplBlocks locale={locale} blocks={s.blocks} />
          </section>
        ))}
        {page.after && <TplBlocks locale={locale} blocks={page.after} />}
        {children}
      </div>
    </div>
  );
}
