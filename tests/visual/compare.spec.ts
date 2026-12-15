// Compares migrated app pages with the template v1 reference (normalized
// fonts), pixel by pixel, and writes a diff image and a JSON summary per
// comparison to tests/visual/output/compare.
//
//   pnpm build && pnpm start -p 3100            # app, against a test database
//   APP_URL=http://localhost:3100 pnpm test:visual:compare
//
// The header utility row is hidden on the app side: it is the one planned
// addition to the template header (named exception 3). Sections marked
// data-tpl-extra (app content the template lacks, exception 6) are hidden too.
import { test, expect, type Page, type Locator } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import {
  NORMALIZE_FONTS_CSS,
  NORMALIZE_FONTS_LINK,
  PAGES,
  VIEWPORTS,
} from "./pages";

const APP_URL = process.env.APP_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), "tests/visual/output/compare");
// Pages above this share of differing pixels fail (see the visual doc).
const MAX_DIFF_RATIO = Number(process.env.MAX_DIFF_RATIO ?? 0.001);

async function settle(page: Page) {
  await page.evaluate(async () => {
    document
      .querySelectorAll("img[loading=lazy]")
      .forEach((img) => img.setAttribute("loading", "eager"));
    await Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .map(
          (img) =>
            new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            })
        )
    );
    await document.fonts.ready;
  });
}

// YouTube is blocked in the harness (named exception 4) and its error page
// renders at random times, so embed contents are hidden on both sides; the
// iframe boxes still take up their space.
const HIDE_EMBEDS = "iframe { visibility: hidden !important; }";

async function openTemplate(page: Page, path: string) {
  await page.goto(path, { waitUntil: "load" });
  await page.addStyleTag({ url: NORMALIZE_FONTS_LINK });
  await page.addStyleTag({ content: NORMALIZE_FONTS_CSS });
  // Source credits inside <main> (links to the old msbjapan.org pages, "edited
  // from ... profiles") are prototype provenance notes, not site copy (named
  // exception 8), so the app omits them.
  await page.addStyleTag({
    content: "main .photo-credit { display: none !important; }",
  });
  await page.addStyleTag({ content: HIDE_EMBEDS });
  // participate.html's "no dates confirmed" paragraph is data-dependent in
  // the app (named exception 9), so it is hidden on both sides.
  await page.addStyleTag({
    content: "#upcoming > p:first-of-type { display: none !important; }",
  });
  await settle(page);
}

async function openApp(page: Page, path: string) {
  await page.goto(`${APP_URL}${path}`, { waitUntil: "load" });
  await page.addStyleTag({
    content:
      ".tpl-utility, [data-tpl-extra], [data-tpl-empty] { display: none !important; }",
  });
  await page.addStyleTag({ content: HIDE_EMBEDS });
  await settle(page);
}

type Result = {
  name: string;
  width: number;
  height: number;
  diffPixels: number;
  ratio: number;
};

function diff(name: string, a: Buffer, b: Buffer): Result {
  const ref = PNG.sync.read(a);
  const app = PNG.sync.read(b);
  const width = Math.max(ref.width, app.width);
  // Element screenshots of fractional-height boxes round to whole pixels, so
  // the same layout can come out 1px taller on one side, and the bottom row
  // blends with whatever sits below the element. A 1px height difference is
  // treated as rounding and the bottom row is dropped; anything larger counts
  // as differing pixels.
  const height =
    Math.abs(ref.height - app.height) <= 1
      ? Math.min(ref.height, app.height) - 1
      : Math.max(ref.height, app.height);
  // Pad both to the same size; any height difference counts as differing pixels.
  const pad = (img: PNG) => {
    const out = new PNG({ width, height, fill: true });
    out.data.fill(255);
    PNG.bitblt(img, out, 0, 0, img.width, Math.min(img.height, height), 0, 0);
    return out;
  };
  const r = pad(ref);
  const p = pad(app);
  const d = new PNG({ width, height });
  const diffPixels = pixelmatch(r.data, p.data, d.data, width, height, {
    threshold: 0.1,
  });
  const file = join(OUT, `${name}.diff.png`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, PNG.sync.write(d));
  const result = {
    name,
    width,
    height,
    diffPixels,
    ratio: diffPixels / (width * height),
  };
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(result, null, 2));
  return result;
}

async function shoot(target: Page | Locator, fullPage = true) {
  return "goto" in target
    ? target.screenshot({ fullPage, animations: "disabled" })
    : target.screenshot({ animations: "disabled" });
}

for (const vp of VIEWPORTS) {
  test.describe(`@ ${vp.name}`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });

    // The shared shell: the header is compared on every viewport, closed and
    // with the menu open. The footer differs by design (named exception 5).
    test("shell: header", async ({ browser }) => {
      const t = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
      });
      const a = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
      });
      await openTemplate(t, "/about.html");
      await openApp(a, "/ja/about");
      const r = diff(
        `${vp.name}/shell-header`,
        await shoot(t.locator("header")),
        await shoot(a.locator(".tpl-shell header"))
      );
      expect(r.ratio, JSON.stringify(r)).toBeLessThanOrEqual(MAX_DIFF_RATIO);
    });

    test("shell: menu open", async ({ browser }) => {
      const t = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
      });
      const a = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
      });
      await openTemplate(t, "/about.html");
      await openApp(a, "/ja/about");
      const shots: Buffer[] = [];
      for (const page of [t, a]) {
        const mobile = page.locator("details.mobile-menu");
        if (await mobile.isVisible()) {
          await mobile.locator("summary").click();
          shots.push(await mobile.screenshot({ animations: "disabled" }));
        } else {
          await page.locator(".desktop-menu details summary").click();
          await page.mouse.move(0, 0);
          shots.push(
            await page
              .locator(".desktop-menu .submenu")
              .screenshot({ animations: "disabled" })
          );
        }
      }
      const r = diff(`${vp.name}/shell-menu-open`, shots[0]!, shots[1]!);
      expect(r.ratio, JSON.stringify(r)).toBeLessThanOrEqual(MAX_DIFF_RATIO);
    });

    for (const p of PAGES.filter((x) => x.app)) {
      test(`page: ${p.name}`, async ({ browser }) => {
        const t = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
        });
        const a = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
        });
        await openTemplate(t, p.template);
        await openApp(a, p.app!);
        // Compare <main> content; the shell has its own tests above. On the app
        // side the page root inside <main> is used: <main> there is a flex item,
        // so it keeps the last child's bottom margin, which in the template
        // collapses out of <main>. The page itself renders the same.
        const r = diff(
          `${vp.name}/${p.name}`,
          await shoot(t.locator("main")),
          await shoot(a.locator("main > .tpl"))
        );
        expect(r.ratio, JSON.stringify(r)).toBeLessThanOrEqual(MAX_DIFF_RATIO);
      });
    }
  });
}
