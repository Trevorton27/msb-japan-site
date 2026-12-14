import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getTeachers } from "@/server/queries/content";
import { teachersCopy, TEMPLATE_TEACHER_SLUGS } from "@/content/tpl/teachers";

// Template v1 teachers and lineage page (site/teacher.html). Teachers in the
// database that the template does not introduce are listed after the template
// sections (data-tpl-extra), linking to their profile pages.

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
  const t = teachersCopy(locale as Locale);
  const en = locale === "en";
  const others = (await getTeachers()).filter(
    (teacher) =>
      !TEMPLATE_TEACHER_SLUGS.includes(teacher.slugJa) &&
      (en ? teacher.nameEn : teacher.nameJa)
  );

  return (
    <div className="tpl">
      <div className="hero page-hero">
        <div className="wrap">
          <h1>{t.title}</h1>
        </div>
      </div>
      <div className="wrap content">
        {t.sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            className={i === 0 ? undefined : "illustrated-text"}
          >
            <h2>{s.title}</h2>
            <img
              className="modern-path-photo"
              src={s.img}
              alt={s.alt}
              width={s.width}
              height={s.height}
              loading={i === 0 ? undefined : "lazy"}
            />
            {s.paras.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.link && (
              <p>
                <Link className="text-link" href={`/${locale}${s.link.href}`}>
                  {s.link.label} <span aria-hidden="true">→</span>
                </Link>
              </p>
            )}
          </section>
        ))}
        {others.length > 0 && (
          <section id="other-teachers" data-tpl-extra="">
            <h2>{dict.teachers?.title}</h2>
            <ul className="related">
              {others.map((teacher) => (
                <li key={teacher.id}>
                  <Link href={`/${locale}/teachers/${teacher.slugJa}`}>
                    {en ? teacher.nameEn : teacher.nameJa}{" "}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
