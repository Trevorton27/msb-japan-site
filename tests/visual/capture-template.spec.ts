// Captures the template v1 reference screenshots: every page at every
// viewport, full page, in two variants:
//   raw/         the template as designed (system fonts)
//   normalized/  the template with the app's fonts swapped in
// plus the mobile menu open and the About submenu open on the home page.
//
//   pnpm test:visual:reference
//
// Output goes to tests/visual/output/reference (gitignored).
import { test, type Page } from "@playwright/test";
import { join } from "node:path";
import { NORMALIZE_FONTS_CSS, NORMALIZE_FONTS_LINK, PAGES, VIEWPORTS } from "./pages";

const OUT = join(process.cwd(), "tests/visual/output/reference");
const VARIANTS = ["raw", "normalized"] as const;

async function settle(page: Page) {
  // Load lazy images so full-page shots are complete.
  await page.evaluate(async () => {
    document.querySelectorAll("img[loading=lazy]").forEach((img) => img.setAttribute("loading", "eager"));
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

async function open(page: Page, path: string, variant: (typeof VARIANTS)[number]) {
  await page.goto(path, { waitUntil: "networkidle" });
  if (variant === "normalized") {
    await page.addStyleTag({ url: NORMALIZE_FONTS_LINK });
    await page.addStyleTag({ content: NORMALIZE_FONTS_CSS });
  }
  await settle(page);
}

for (const variant of VARIANTS) {
  for (const vp of VIEWPORTS) {
    test.describe(`${variant} @ ${vp.name}`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });

      for (const p of PAGES) {
        test(p.name, async ({ page }) => {
          await open(page, p.template, variant);
          await page.screenshot({
            path: join(OUT, variant, vp.name, `${p.name}.png`),
            fullPage: true,
            animations: "disabled",
          });
        });
      }

      test("state: menu open", async ({ page }) => {
        await open(page, "/index.html", variant);
        const mobile = page.locator("details.mobile-menu");
        if (await mobile.isVisible()) {
          await mobile.locator("summary").click();
        } else {
          await page.locator(".desktop-menu details summary").click();
        }
        await page.screenshot({
          path: join(OUT, variant, vp.name, `_state-menu-open.png`),
          animations: "disabled",
        });
      });
    });
  }
}
