import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Flat, editorial building blocks for the public site (client PDF, 2026-10).
// Content sits directly on the ivory page: no cards, shadows or floating
// boxes. Sections are separated by thin warm-gray rules instead.

/** Page title in Shippori Mincho with a short gold rule. */
export function PageHeading({
  children,
  lead,
  align = "left",
  className,
}: {
  children: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <header className={cn(centered && "text-center", className)}>
      {centered && (
        <span
          aria-hidden
          className="bg-gold-500 mx-auto mb-6 block h-px w-12"
        />
      )}
      <h1 className="tracking-heading text-charcoal-900 text-[1.75rem] leading-snug font-medium sm:text-4xl">
        {children}
      </h1>
      {!centered && (
        <span aria-hidden className="bg-gold-500 mt-5 block h-px w-12" />
      )}
      {lead && (
        <p
          className={cn(
            "text-charcoal-600 mt-6 leading-loose",
            centered && "mx-auto max-w-xl"
          )}
        >
          {lead}
        </p>
      )}
    </header>
  );
}

/** Section heading (h2). `accent` adds the muted-red rule used on Programs. */
export function SectionHeading({
  children,
  as: Tag = "h2",
  className,
}: {
  children: ReactNode;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        Tag === "h2"
          ? "tracking-heading text-charcoal-900 text-xl font-semibold sm:text-2xl"
          : "tracking-heading text-burgundy-500 text-lg font-semibold",
        className
      )}
    >
      {children}
    </Tag>
  );
}

/** A flat page section separated from the previous one by a thin rule. */
export function EditorialSection({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "border-charcoal-200 mt-14 scroll-mt-20 border-t pt-12 sm:mt-16 sm:pt-14",
        className
      )}
    >
      {children}
    </section>
  );
}

/** Upright pull-quote with a muted-red left rule. */
export function PullQuote({
  children,
  attribution,
  className,
}: {
  children: ReactNode;
  attribution?: ReactNode;
  className?: string;
}) {
  return (
    <blockquote
      className={cn(
        "border-rust-400 text-charcoal-700 border-l-2 pl-6 text-lg leading-loose",
        className
      )}
    >
      {children}
      {attribution && (
        <footer className="text-charcoal-500 mt-3 text-right text-sm tracking-wide">
          {attribution}
        </footer>
      )}
    </blockquote>
  );
}

/** Body paragraph at a comfortable reading measure. */
export const prose = "mt-4 leading-loose text-charcoal-600";

export type IconNavEntry = {
  href: string;
  title: ReactNode;
  description?: ReactNode | ReactNode[];
  icon?: ReactNode;
};

/**
 * Design B navigation list: thin gold left rule, small line icon, red
 * Mincho title, short description and an arrow, separated by hairlines.
 */
export function IconNavList({
  items,
  className,
}: {
  items: IconNavEntry[];
  className?: string;
}) {
  return (
    <ul className={cn("divide-charcoal-200 divide-y", className)}>
      {items.map((item) => {
        const lines =
          item.description == null
            ? []
            : Array.isArray(item.description)
              ? item.description
              : [item.description];
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group focus-visible:outline-gold-600 flex items-center gap-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-6"
            >
              <span className="border-gold-500 flex min-w-0 flex-1 items-center gap-4 border-l pl-4 sm:gap-6 sm:pl-6">
                {item.icon && (
                  <span
                    aria-hidden
                    className="text-gold-600 w-11 shrink-0 sm:w-12"
                  >
                    {item.icon}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="font-heading tracking-heading text-burgundy-500 block text-lg font-medium sm:text-xl">
                    {item.title}
                  </span>
                  {lines.map((line, i) => (
                    <span
                      key={i}
                      className="text-charcoal-600 mt-1.5 block text-sm leading-relaxed"
                    >
                      {line}
                    </span>
                  ))}
                </span>
              </span>
              <ArrowRight
                aria-hidden
                strokeWidth={1.25}
                className="text-burgundy-500 size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Flat list of entries (articles, events, books…) separated by hairlines. */
export function EntryList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "divide-charcoal-200 border-charcoal-200 divide-y border-y",
        className
      )}
    >
      {children}
    </ul>
  );
}

/** One row of an EntryList. Pass `href` to make the whole row a link. */
export function EntryRow({
  href,
  title,
  meta,
  description,
  date,
  media,
  children,
  external,
  headingAs: Heading = "h2",
}: {
  headingAs?: "h2" | "h3";
  href?: string;
  title: ReactNode;
  meta?: ReactNode;
  description?: ReactNode;
  date?: ReactNode;
  media?: ReactNode;
  children?: ReactNode;
  external?: boolean;
}) {
  const body = (
    <>
      {media && <div className="w-full shrink-0 sm:w-40">{media}</div>}
      <div className="min-w-0 flex-1">
        <Heading className="font-heading tracking-heading text-charcoal-900 group-hover:text-burgundy-500 text-lg leading-snug font-semibold transition-colors">
          {title}
        </Heading>
        {meta && <div className="text-charcoal-500 mt-1.5 text-sm">{meta}</div>}
        {description && (
          <div className="text-charcoal-600 mt-2 text-sm leading-relaxed">
            {description}
          </div>
        )}
        {date && (
          <p className="text-charcoal-500 mt-2 text-xs tracking-wide">{date}</p>
        )}
        {children}
      </div>
      {href && (
        <ArrowRight
          aria-hidden
          strokeWidth={1.25}
          className="text-burgundy-500 hidden size-5 shrink-0 self-center transition-transform group-hover:translate-x-1 motion-reduce:transition-none sm:block"
        />
      )}
    </>
  );
  const rowClass =
    "group flex flex-col gap-4 py-7 sm:flex-row sm:items-start sm:gap-6";
  return (
    <li>
      {href ? (
        external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              rowClass,
              "focus-visible:outline-gold-600 focus-visible:outline-2 focus-visible:outline-offset-4"
            )}
          >
            {body}
          </a>
        ) : (
          <Link
            href={href}
            className={cn(
              rowClass,
              "focus-visible:outline-gold-600 focus-visible:outline-2 focus-visible:outline-offset-4"
            )}
          >
            {body}
          </Link>
        )
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

/** Small inline text link with an arrow, for "learn more"-style actions. */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group text-burgundy-500 inline-flex items-center gap-2 text-sm tracking-wide underline-offset-4 hover:underline",
        className
      )}
    >
      {children}
      <ArrowRight
        aria-hidden
        strokeWidth={1.25}
        className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}

/** Inline metadata (mode, price, type…) as plain text, not pill badges. */
export function MetaList({
  items,
  className,
}: {
  items: ReactNode[];
  className?: string;
}) {
  const shown = items.filter(
    (item) => item != null && item !== false && item !== ""
  );
  if (shown.length === 0) return null;
  return (
    <span
      className={cn(
        "text-gold-700 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-wide",
        className
      )}
    >
      {shown.map((item, i) => (
        <span key={i} className="inline-flex items-center gap-3">
          {i > 0 && <span aria-hidden className="bg-charcoal-200 h-3 w-px" />}
          {item}
        </span>
      ))}
    </span>
  );
}

/** A flat note set off by a gold left rule, replacing boxed callouts. */
export function NoteBlock({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-gold-500 border-l-2 py-1 pl-6", className)}>
      {children}
    </div>
  );
}

/** Primary text button used for calls to action on public pages. */
export const ctaButton =
  "inline-block rounded-sm bg-burgundy-500 px-6 py-3 text-sm tracking-wide text-white transition-colors hover:bg-burgundy-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy-500";
