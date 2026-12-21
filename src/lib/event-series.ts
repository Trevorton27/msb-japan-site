// Stable series keys connect CMS events to the relevant program pages.
export const MONTHLY_ZAZEN_SERIES = {
  slugJa: "monthly-zazen-tashi-gachil",
  slugEn: "monthly-meditation-retreat-tashi-gachil",
  titleJa: "タシ・ガチルの月例座禅会",
  titleEn: "Monthly One-Day Meditation Retreat at Tashi Gachil",
};

export const JAPAN_TEACHINGS_SERIES = {
  // Reuse the existing annual teachings series and its event records.
  slugJa: "nenji-howa",
  slugEn: "annual-teachings",
  titleJa: "来日法話（年次法話会）",
  titleEn: "Teachings During Visits to Japan",
};

export const SHEDRA_SERIES = {
  slugJa: "shedra",
  slugEn: "shedra",
  titleJa: "シェダ",
  titleEn: "Shedra",
};

export const NYINGMA_SUMMER_SEMINAR_SERIES = {
  slugJa: "nyingma-summer-seminar",
  slugEn: "nyingma-summer-seminar",
  titleJa: "ニンマ・サマー・セミナー",
  titleEn: "Nyingma Summer Seminar",
};

export const PROGRAM_EVENT_SERIES = [
  MONTHLY_ZAZEN_SERIES,
  JAPAN_TEACHINGS_SERIES,
  SHEDRA_SERIES,
  NYINGMA_SUMMER_SEMINAR_SERIES,
];

// A program is selectable even before its series exists in the database.
export function newProgramSeriesId(slugJa: string) {
  return `new:${slugJa}`;
}
