import type { Locale } from "@/lib/i18n/config";

export function newsCopy(locale: Locale) {
  return locale === "ja"
    ? { title: "お知らせ", all: "お知らせ一覧", empty: "現在、お知らせはありません。" }
    : { title: "News", all: "All News", empty: "There are no announcements at the moment." };
}
