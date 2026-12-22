/**
 * Publishing, deleting and editing in the admin must show on the public site
 * on the very next visit, not after the 60-second background refresh.
 *
 * Meaningful only against a production build (CI runs `next start`): the dev
 * server never caches pages, so there everything is always fresh.
 *
 * Each check loads the public page once in a fresh context and asserts on
 * that load, without reloading: a stale cached copy fails the test.
 */
import { test, expect } from "./fixtures";
import type { Browser } from "@playwright/test";

const TS = Date.now();

/** One visit in a fresh context (no router cache), then the page's text. */
async function firstVisit(browser: Browser, url: string) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(url);
  return { page, close: () => ctx.close() };
}

/** Load a public page so a cached copy exists before the admin change. */
async function warm(browser: Browser, url: string) {
  const { close } = await firstVisit(browser, url);
  await close();
}

test.describe.serial("Public pages refresh after admin changes", () => {
  const TITLE = `Revalidation Post ${TS}`;
  let postId: string | null = null;

  test("R1 a newly published news post shows on the home and news pages on the first visit", async ({
    adminPage: page,
    browser,
  }) => {
    await warm(browser, "/ja");
    await warm(browser, "/en");
    await warm(browser, "/ja/news");
    await warm(browser, "/en/news");

    await page.goto("/admin/content/new");
    await page.fill("#titleJa", `再検証テスト ${TS}`);
    await page.fill("#titleEn", TITLE);
    await page.fill("#slugJa", `revalidation-ja-${TS}`);
    await page.fill("#slugEn", `revalidation-${TS}`);
    await page.selectOption("#format", "OTHER");
    await page.fill("#bodyJa", "掲載内容の確認");
    await page.fill("#bodyEn", "Announcement body");
    await page.selectOption('select[name="type"]', "BLOG");
    await page.selectOption('select[name="status"]', "PUBLISHED");
    await page.getByRole("button", { name: "Create Post" }).click();
    await page.waitForURL(/\/admin\/content$/, { timeout: 10_000 });
    const href = await page
      .locator("tr")
      .filter({ hasText: TITLE })
      .getByRole("link", { name: "Edit" })
      .getAttribute("href");
    postId = href?.split("/").pop() ?? null;
    expect(postId).toBeTruthy();

    for (const [url, text] of [
      ["/ja", `再検証テスト ${TS}`],
      ["/en", TITLE],
      ["/ja/news", `再検証テスト ${TS}`],
      ["/en/news", TITLE],
    ] as const) {
      const visit = await firstVisit(browser, url);
      await expect(visit.page.getByText(text)).toBeVisible();
      await visit.close();
    }
  });

  test("R2 a deleted news post is gone from the home and news pages on the first visit", async ({
    adminPage: page,
    browser,
  }) => {
    test.skip(!postId, "Post was not created in R1");
    await warm(browser, "/en/news");

    await page.goto(`/admin/content/${postId}`);
    await page.getByRole("button", { name: "Delete" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Delete" })
      .click();
    await page.waitForURL(/\/admin\/content$/, { timeout: 10_000 });
    postId = null;

    for (const url of ["/en/news", "/en"]) {
      const visit = await firstVisit(browser, url);
      await expect(visit.page.getByText(TITLE)).toHaveCount(0);
      await visit.close();
    }
  });

  const PRODUCT = `Revalidation Product ${TS}`;
  let productId: string | null = null;

  test("R3 a new product shows in /shop on the first visit", async ({
    adminPage: page,
    browser,
  }) => {
    await warm(browser, "/en/shop");

    await page.goto("/admin/products/new");
    await page.fill('input[name="nameJa"]', `再検証商品 ${TS}`);
    await page.fill('input[name="nameEn"]', PRODUCT);
    await page.fill('input[name="slugJa"]', `revalidation-product-ja-${TS}`);
    await page.fill('input[name="slugEn"]', `revalidation-product-${TS}`);
    const variants = page.locator("fieldset").nth(1);
    await variants.locator("input").first().fill("標準");
    await variants.locator('input[type="number"]').first().fill("1000");
    await variants.locator('input[type="number"]').last().fill("5");
    await page.getByRole("button", { name: "Create Product" }).click();
    await page.waitForURL(/\/admin\/products$/, { timeout: 10_000 });
    const href = await page
      .locator("tr")
      .filter({ hasText: PRODUCT })
      .getByRole("link", { name: "Edit" })
      .getAttribute("href");
    productId = href?.split("/").pop() ?? null;
    expect(productId).toBeTruthy();

    const visit = await firstVisit(browser, "/en/shop");
    await expect(visit.page.getByText(PRODUCT)).toBeVisible();
    await visit.close();
  });

  test("R4 a deleted product is gone from /shop on the first visit", async ({
    adminPage: page,
    browser,
  }) => {
    test.skip(!productId, "Product was not created in R3");
    await warm(browser, "/en/shop");

    await page.goto(`/admin/products/${productId}`);
    await page.getByRole("button", { name: "Delete" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Delete" })
      .click();
    await page.waitForURL(/\/admin\/products$/, { timeout: 10_000 });
    productId = null;

    const visit = await firstVisit(browser, "/en/shop");
    await expect(visit.page.getByText(PRODUCT)).toHaveCount(0);
    await visit.close();
  });
});
