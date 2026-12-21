/**
 * Template v1 migration: redirects, canonical teaching URLs, /participate and
 * the sitemap. Read-only: nothing here writes to the database.
 */
import { test, expect } from "./fixtures";

test.describe("Template v1 routes", () => {
  for (const [from, to] of [
    ["/ja/teachings/dharma-article", "/ja/blog"],
    ["/en/teachings/dharma-articles", "/en/blog"],
    ["/en/teachings/msbj-link-en", "/en/teachings/msbj-link"],
    ["/pg641.html", "/ja/blog"],
  ] as const) {
    test(`T1 ${from} redirects permanently to ${to}`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status()).toBe(308);
      expect(new URL(res.headers()["location"]!, "http://x").pathname).toBe(to);
    });
  }

  test("T2 a template dharma article under /teachings redirects to /blog", async ({
    page,
    request,
  }) => {
    await page.goto("/ja/blog");
    // Only dharma articles redirect. Legacy blog posts, listed in the news
    // section ([data-tpl-extra]), have the OTHER format and stay on /teachings.
    const article = page
      .locator(
        "xpath=//main//a[starts-with(@href, '/ja/blog/')][not(ancestor::*[@data-tpl-extra])]"
      )
      .first();
    // count() doesn't wait: getAttribute would wait for a link until the
    // test timed out on a database without template teachings.
    const href =
      (await article.count()) > 0 ? await article.getAttribute("href") : null;
    test.skip(!href, "Template teachings not imported in this database");
    const slug = href!.split("/").pop()!;
    // The public layout streams, so the redirect arrives as a meta refresh
    // plus a client navigation rather than a 308 status.
    await page.goto(`/ja/teachings/${slug}`);
    await expect(page).toHaveURL(new RegExp(`/ja/blog/${slug}$`));
    const html = await (await request.get(`/ja/teachings/${slug}`)).text();
    expect(html).toContain(`url=/ja/blog/${slug}`);
  });

  test("T3 /participate shows the template sections and anchors", async ({
    page,
  }) => {
    await page.goto("/ja/participate");
    await expect(
      page.getByRole("heading", { level: 1, name: "学びと参加" })
    ).toBeVisible();
    for (const id of ["upcoming", "online", "japan"]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await expect(page.locator("#upcoming a[href='/ja/contact']")).toHaveCount(
      1
    );
  });

  test("T4 sitemap lists the new template routes", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of [
      "/ja/participate",
      "/en/path",
      "/ja/teachings/msbj-link",
      "/ja/blog",
    ]) {
      expect(xml).toContain(`${path}</loc>`);
    }
    expect(xml).not.toContain("/teachings/dharma-article</loc>");
  });
});
