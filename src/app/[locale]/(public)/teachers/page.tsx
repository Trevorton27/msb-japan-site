import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/public/editorial";
import { getTeachers } from "@/server/queries/content";
import { parseBio } from "@/lib/content/bio";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata?.teachersTitle,
    description: dict.metadata?.teachersDescription,
  };
}

export default async function TeachersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);

  const teachers = await getTeachers();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading lead={dict.teachers?.description}>{dict.teachers?.title}</PageHeading>

      <div className="mt-12 divide-y divide-charcoal-200 border-t border-charcoal-200">
        {teachers.map((teacher) => {
          const name =
            locale === "en" && teacher.nameEn ? teacher.nameEn : teacher.nameJa;
          const bio =
            locale === "en" && teacher.bioEn ? teacher.bioEn : teacher.bioJa;
          const anchor =
            locale === "en" && teacher.slugEn ? teacher.slugEn : teacher.slugJa;

          const imageUrl =
            teacher.slugJa === "dzigar-kongtrul-rinpoche"
              ? "/images/rinpocheIntro.png"
              : teacher.imageUrl;

          return (
            <section key={teacher.id} id={anchor} className="scroll-mt-20 py-12">
              <h2 className="text-2xl font-medium tracking-heading text-charcoal-900">{name}</h2>
              <div className="mt-8 flex flex-col gap-8 sm:flex-row">
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={name}
                      className="h-40 w-40 flex-shrink-0 object-cover"
                    />
                  )}
                  <div className="space-y-4">
                    {parseBio(bio ?? "").map((block, idx) => {
                      switch (block.kind) {
                        case "tagline":
                          return (
                            <p
                              key={idx}
                              className="text-burgundy-500 text-sm tracking-wide"
                            >
                              {block.text}
                            </p>
                          );
                        case "heading":
                          return (
                            <h3
                              key={idx}
                              className="text-burgundy-500 pt-4 text-lg font-medium tracking-heading"
                            >
                              {block.text}
                            </h3>
                          );
                        case "quote":
                          return (
                            <blockquote
                              key={idx}
                              className="border-rust-400 text-charcoal-700 space-y-3 border-l-2 pl-5 text-sm leading-loose"
                            >
                              {block.paragraphs.map((q) => (
                                <p key={q}>{q}</p>
                              ))}
                              {block.source && (
                                <footer className="text-charcoal-500 text-xs">
                                  {block.source}
                                </footer>
                              )}
                            </blockquote>
                          );
                        default:
                          return (
                            <p
                              key={idx}
                              className="text-charcoal-600 text-sm leading-loose"
                            >
                              {block.text}
                            </p>
                          );
                      }
                    })}
                  </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
