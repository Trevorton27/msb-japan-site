import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import {
  getTeachingsByTopic,
  getTopicBySlug,
  getTopics,
} from "@/server/queries/teachings";
import { teachingsCopy } from "@/content/tpl/teachings";
import { TplPageHero } from "@/components/tpl/simple-page";
import { TplTopicArchive } from "@/components/tpl/teachings";

// Template v1 topic page (site/topic-*.html): teachings whose primary or
// related topic is this one, newest first.

type Props = { params: Promise<{ locale: string; topic: string }> };

async function load(params: Props["params"]) {
  const { locale, topic: slug } = await params;
  if (!isValidLocale(locale)) return null;
  const topic = await getTopicBySlug(slug);
  if (!topic) return null;
  const en = locale === "en";
  const title = en ? topic.titleEn : topic.titleJa;
  if (!title) return null;
  return { locale, topic, title, en };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  return data ? { title: data.title } : {};
}

export default async function TopicPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, topic, title, en } = data;
  const t = teachingsCopy(locale as Locale);
  const [posts, topics] = await Promise.all([
    getTeachingsByTopic(topic.id, locale),
    getTopics(),
  ]);
  const others = topics.filter(
    (x) => x.id !== topic.id && (en ? x.titleEn : x.titleJa)
  );

  return (
    <div className="tpl">
      <TplPageHero
        hero={{
          titleLines: [title],
          lead: (en ? topic.promptEn : topic.promptJa) ?? undefined,
        }}
      />
      <div className="wrap content">
        <section>
          <h2>{t.topic.listTitle}</h2>
          {(en ? topic.scopeEn : topic.scopeJa) && (
            <p>{en ? topic.scopeEn : topic.scopeJa}</p>
          )}
          <TplTopicArchive
            locale={locale}
            posts={posts}
            formatLabel={t.formatLabel}
          />
        </section>
        <section>
          <h2>{t.topic.otherTopics}</h2>
          <ul className="related">
            {others.map((x) => (
              <li key={x.id}>
                <Link href={`/${locale}/teachings/topics/${x.slug}`}>
                  {en ? x.titleEn : x.titleJa}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link className="text-link" href={`/${locale}${t.topic.back.href}`}>
              {t.topic.back.label}
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
