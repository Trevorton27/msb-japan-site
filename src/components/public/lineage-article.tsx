import Link from "next/link";
import { splitListItem } from "@/lib/content/list-item";
import { PageHeading } from "@/components/public/editorial";

export type LineageBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "reference"; text: string };

export function LineageArticle({
  title,
  blocks,
  backHref,
  backLabel,
}: {
  title: string;
  blocks: LineageBlock[];
  backHref: string;
  backLabel: string;
}) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading>{title}</PageHeading>
      <div className="mt-10 space-y-6">
        {blocks.map((block, idx) => {
          switch (block.kind) {
            case "paragraph":
              return (
                <p key={idx} className="text-charcoal-600 leading-loose">
                  {block.text}
                </p>
              );
            case "list":
              return (
                <ul
                  key={idx}
                  className="border-rust-400 space-y-3 border-l-2 pl-6"
                >
                  {block.items.map((item) => {
                    const { label, sep, text } = splitListItem(item);
                    return (
                      <li
                        key={item}
                        className="text-charcoal-600 leading-relaxed"
                      >
                        <span className="text-charcoal-900">
                          {label}
                        </span>
                        {sep}
                        {text}
                      </li>
                    );
                  })}
                </ul>
              );
            case "reference":
              return (
                <p
                  key={idx}
                  className="border-charcoal-200 text-charcoal-500 border-t pt-6 text-sm"
                >
                  {block.text}
                </p>
              );
          }
        })}
      </div>
      <Link
        href={backHref}
        className="text-burgundy-500 hover:text-burgundy-700 mt-14 inline-block text-sm tracking-wide underline-offset-4 transition-colors hover:underline"
      >
        ← {backLabel}
      </Link>
    </article>
  );
}
