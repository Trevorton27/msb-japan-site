import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getTeacherBySlug } from "@/server/queries/content";
import { TplTeacherBio } from "@/components/tpl/teacher-bio";

// Teacher profile in the template v1 profile layout (site/rinpoche.html,
// dungse.html). The biography is the Teacher record's bio, managed in admin.

const TEMPLATE_PHOTOS: Record<string, { src: string; anchor: string }> = {
  "dzigar-kongtrul-rinpoche": {
    src: "/images/tpl/rinpoche-profile.jpg",
    anchor: "#rinpoche",
  },
  "dungse-jampal-norbu": {
    src: "/images/tpl/dungse-profile.jpg",
    anchor: "#dungse",
  },
};

const BACK = {
  ja: "導師と伝承に戻る",
  en: "Back to Teachers and Lineage",
} as const;

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return null;
  const teacher = await getTeacherBySlug(decodeURIComponent(slug), locale);
  if (!teacher) return null;
  const name = locale === "en" ? teacher.nameEn : teacher.nameJa;
  const bio = locale === "en" ? teacher.bioEn : teacher.bioJa;
  // EN shows only translated profiles; there is no JA fallback.
  if (!name) return null;
  return { locale, teacher, name, bio };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  return data ? { title: data.name } : {};
}

export default async function TeacherProfilePage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, teacher, name, bio } = data;
  const photo = TEMPLATE_PHOTOS[teacher.slugJa];
  const img = photo?.src ?? teacher.imageUrl;

  return (
    <div className="tpl">
      <div className="hero page-hero">
        <div className="wrap">
          <h1>{name}</h1>
        </div>
      </div>
      <div className="wrap content">
        <section
          aria-label={name}
          className="illustrated-text"
          id={teacher.slugJa}
        >
          {img && (
            <img
              className="modern-path-photo"
              src={img}
              alt={name}
              {...(photo ? { width: 1400, height: 745 } : {})}
            />
          )}
          {bio && <TplTeacherBio bio={bio} />}
        </section>
        <p>
          <Link
            className="text-link"
            href={`/${locale}/teachers${photo?.anchor ?? ""}`}
          >
            <span aria-hidden="true">←</span> {BACK[locale]}
          </Link>
        </p>
      </div>
    </div>
  );
}
