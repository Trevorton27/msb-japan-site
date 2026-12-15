import { parseBio } from "@/lib/content/bio";

// Renders a Teacher.bioJa / bioEn (see src/lib/content/bio.ts) as plain
// elements, so the template's scoped typography styles it.
export function TplTeacherBio({ bio }: { bio: string }) {
  return (
    <>
      {parseBio(bio).map((block, idx) => {
        switch (block.kind) {
          case "tagline":
            return (
              <p key={idx} className="eyebrow">
                {block.text}
              </p>
            );
          case "heading":
            return <h3 key={idx}>{block.text}</h3>;
          case "quote":
            return (
              <figure key={idx} className="vision-quote">
                <blockquote>
                  {block.paragraphs.map((q) => (
                    <p key={q}>{q}</p>
                  ))}
                </blockquote>
                {block.source && <figcaption>{block.source}</figcaption>}
              </figure>
            );
          default:
            return <p key={idx}>{block.text}</p>;
        }
      })}
    </>
  );
}
