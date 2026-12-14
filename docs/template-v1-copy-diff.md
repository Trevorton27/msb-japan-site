# Template v1 copy diff: pages awaiting MSBJ approval

The audit (`docs/template-v1-migration-audit.md`, conflicts) requires a side-by-side review before template copy replaces existing inline page copy on these routes. They are **not** replaced yet. Each keeps its current content until Trevor/MSBJ approve; Phase 8 restyles them with template tokens either way.

## `/history` ← template `history.html`

| | Current page (`src/app/[locale]/(public)/history/page.tsx`) | Template `history.html` |
| --- | --- | --- |
| Title | 歴史 / History | 沿革 (lead: MSB Japanの設立と活動の記録。) |
| Subject | A brief history of **Dzigar Kongtrul Rinpoche and MSB in the U.S.**: Rinpoche's birth and family, training, move to the U.S. in 1989, Naropa, founding of MSB, Phuntsok Choling and Pema Osel Do Ngak Choling, Mangalam Dharma City Centers, his teaching travels (6 paragraphs, 2 photos) | A year-by-year record of **MSB Japan, 2001–2017**: founding in Kyoto (2001), every annual teaching by title, the Izu branch (2010), incorporation (2015), Dungse Jampal Norbu's teachings (2016–17). Introduced as 日本公式サイトに掲載されている2001年から2017年までの記録です。 |
| Overlap | None. The two pages cover different subjects | |

**Proposal:** `/history` becomes the template's MSB Japan chronology (it is what the About page's 沿革 link promises). The current Rinpoche history is not lost: most of it is already in Rinpoche's Teacher bio on `/teachers/dzigar-kongtrul-rinpoche`; the rest (MSB U.S. centers) could move there or to `/lineage`. Needs a decision on where the current text goes, and EN for the chronology (titles of teachings need MSBJ's approved English).

## `/organization-info` ← template `organization.html`

| | Current page | Template `organization.html` |
| --- | --- | --- |
| Title | 法人概要 / Organization Overview | 法人概要 (lead: 一般社団法人マンガラ・シュリ・ブティ・ジャパンの概要。) |
| Content | Heading 一般社団法人マンガラ・シュリ・ブティ・ジャパンとは, then 4 paragraphs: what MSBJ is; founded April 2001 as the Japan chapter of MSB; monthly study groups and meditation; incorporated 2 November 2015 | A facts table: 名称, 英文名称, 設立目的, 特別顧問, 代表理事 (岡林), 電話 (075-200-7126), HP (http://www.msbjapan.org), 創立 (April 2001 / November 2015) |
| Overlap | Founding and incorporation dates match (the template omits the day, 2 November) | |

**Proposal:** use the template table. The four current paragraphs are covered by the About page's 日本での歩み section. Two items need confirmation before publishing: the representative director's name and phone number (personal contact details on a public page), and the HP row, which links to the old site this one replaces.

## Already replaced, for the record

- `/about`: the old page was a list of links (vision, centers, donate, organization), not copy; every linked route stays live. See `docs/template-v1-functional-parity.md`, Phase 4c.
- `/teachers`: the full Teacher bios moved to `/teachers/[slug]` unchanged (the database stays the source for bios, per the audit).
