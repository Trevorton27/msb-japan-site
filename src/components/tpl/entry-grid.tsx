import Link from "next/link";

// Template v1 "ways to engage" cards (`ul.entry-grid`), shared by home and start.
export function TplEntryGrid({
  locale,
  entries,
}: {
  locale: string;
  entries: { title: string; body: string; href: string }[];
}) {
  return (
    <ul className="entry-grid">
      {entries.map((e) => (
        <li key={e.href}>
          <Link href={`/${locale}${e.href}`}>
            <img
              className="entry-lotus"
              src="/images/tpl/lotus-motif.svg"
              alt=""
              width={64}
              height={48}
            />
            <strong>{e.title}</strong>
            <span>{e.body}</span>
            <span className="entry-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
