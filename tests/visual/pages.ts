// Template page → app route pairs for visual comparison.
// `app` is null until the page is migrated; those pages are captured as
// references only. Keep in step with docs/template-v1-route-map.md.
import { readdirSync } from "node:fs";
import { join } from "node:path";

export type PagePair = { name: string; template: string; app: string | null };

export const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
  { name: "375", width: 375, height: 812 },
] as const;

// Migrated routes.
const APP_ROUTES: Record<string, string> = {
  "index.html": "/ja",
  "start.html": "/ja/start",
  "about.html": "/ja/about",
  "teacher.html": "/ja/teachers",
  "path.html": "/ja/path",
  "lineage-training.html": "/ja/lineage-training",
  "participate.html": "/ja/participate",
  "practice.html": "/ja/participate/practice",
  "shedra.html": "/ja/participate/shedra",
  "nyingma-summer-seminar.html": "/ja/participate/nyingma-summer-seminar",
  "modern-path.html": "/ja/lineage/modern-path",
  "resources.html": "/ja/books",
  "video-teachings.html": "/ja/videos",
  "lineage.html": "/ja/lineage/longchen-nyingtik",
  "wisdom.html": "/ja/teachings",
  "msbj-link.html": "/ja/teachings/msbj-link",
  "dharma-articles.html": "/ja/blog",
};

// Teaching pages, once imported (scripts/import-template-v1-teachings.ts).
// Slug rule from docs/template-v1-route-map.md.
function teachingRoute(file: string): string | null {
  const stem = file.replace(/\.html$/, "");
  if (stem === "dharma-articles") return null;
  if (stem.startsWith("topic-")) return `/ja/teachings/topics/${stem.slice("topic-".length)}`;
  if (stem.startsWith("dharma-")) return `/ja/blog/${stem.slice("dharma-".length).toLowerCase()}`;
  if (stem.startsWith("link-")) return `/ja/teachings/msbj-link/${stem.slice("link-".length).toLowerCase()}`;
  return null;
}

const SITE_DIR = join(process.cwd(), "vendor/template-v1/site");

export const PAGES: PagePair[] = readdirSync(SITE_DIR)
  .filter((f) => f.endsWith(".html"))
  .sort()
  .map((file) => ({
    name: file.replace(/\.html$/, ""),
    template: `/${file}`,
    app: APP_ROUTES[file] ?? teachingRoute(file),
  }));

// The app keeps Shippori Mincho and Noto Sans JP 300 (AGENTS.md), so the
// "normalized" reference swaps the template's system fonts for those, at the
// weights the app loads. Diffs against it measure layout, not typeface.
export const NORMALIZE_FONTS_CSS = `
:root { --serif: "Shippori Mincho", serif !important; }
body { font-family: "Noto Sans JP", sans-serif !important; font-weight: 300; }
* { font-synthesis: none !important; }
`;

export const NORMALIZE_FONTS_LINK =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300&family=Shippori+Mincho:wght@400;500;600;700&display=block";
