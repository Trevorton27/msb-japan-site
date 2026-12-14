/**
 * Tests: 14.1 – 14.13  Navigation & i18n
 *
 * Covers middleware locale redirects, the template v1 desktop and mobile
 * menus, and the language switcher (incl. anchors).
 */
import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3000";

test.describe("Middleware – locale redirects (14.1 – 14.3)", () => {
  test("14.1 bare /about redirects to /ja/about (default locale)", async ({ browser }) => {
    // Use Playwright locale option which sets Accept-Language: ja header
    const ctx = await browser.newContext({ locale: "ja" });
    const page = await ctx.newPage();
    await page.goto("/about");
    await expect(page).toHaveURL(`${BASE}/ja/about`);
    await ctx.close();
  });

  test("14.2 bare /about redirects to /en/about when NEXT_LOCALE=en cookie is set", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({
      storageState: undefined,
    });
    await ctx.addCookies([
      { name: "NEXT_LOCALE", value: "en", domain: "localhost", path: "/" },
    ]);
    const page = await ctx.newPage();
    await page.goto("/about");
    await expect(page).toHaveURL(`${BASE}/en/about`);
    await ctx.close();
  });

  test("14.3 /api paths are not locale-redirected", async ({ request }) => {
    // The auth endpoint should not be redirected
    const res = await request.get("/api/auth/providers");
    // Expect a non-redirect response (2xx or 405 — not 3xx)
    expect(res.status()).toBeLessThan(300);
  });

  test("14.3 /admin paths are not locale-redirected", async ({ page }) => {
    await page.goto("/admin/login");
    // Should land on /admin/login, not /ja/admin/login
    await expect(page).toHaveURL(`${BASE}/admin/login`);
  });
});

// Template v1 header (2026-12). Replaces the outline v11 Lineage dropdown and
// hamburger sheet tests: the menus are now native <details> elements.
test.describe("Desktop nav – template v1 (14.4 – 14.6)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en");
  });

  test("14.4 primary links point at the new information architecture", async ({ page }) => {
    const nav = page.locator(".tpl-shell .desktop-menu");
    const expected: [RegExp, string][] = [
      [/^start here$/i, "/en/start"],
      [/^explore the teachings$/i, "/en/teachings"],
      [/^experience in person$/i, "/en/participate"],
      [/^structured learning$/i, "/en/lineage-training"],
      [/^walking the buddhist path$/i, "/en/path"],
    ];
    for (const [name, href] of expected) {
      await expect(nav.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });

  test("14.5 About submenu opens on click and its Teachers link navigates", async ({ page }) => {
    const nav = page.locator(".tpl-shell .desktop-menu");
    await nav.locator("summary").click();
    const submenu = nav.locator(".submenu");
    await expect(submenu).toBeVisible();
    await submenu.getByRole("link", { name: /^teachers and lineage$/i }).click();
    await expect(page).toHaveURL(/\/en\/teachers$/);
  });

  test("14.6 keyboard: Enter opens the submenu, Escape closes it and keeps focus", async ({ page }) => {
    const summary = page.locator(".tpl-shell .desktop-menu summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".tpl-shell .desktop-menu .submenu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".tpl-shell .desktop-menu .submenu")).toBeHidden();
    await expect(summary).toBeFocused();
  });
});

test.describe("Mobile nav – template v1 (14.7 – 14.10)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone SE
    await page.goto("/en");
  });

  test("14.7 the Menu control opens the full menu", async ({ page }) => {
    const menu = page.locator(".tpl-shell details.mobile-menu");
    await menu.locator("summary").click();
    await expect(menu.getByRole("link", { name: /^start here$/i })).toBeVisible();
    await expect(menu.getByRole("link", { name: /^our centers$/i })).toBeVisible();
  });

  test("14.8 the desktop menu is hidden on mobile", async ({ page }) => {
    await expect(page.locator(".tpl-shell .desktop-menu")).toBeHidden();
  });

  test("14.9 tapping a menu link navigates and closes the menu", async ({ page }) => {
    const menu = page.locator(".tpl-shell details.mobile-menu");
    await menu.locator("summary").click();
    await menu.getByRole("link", { name: /^teachers and lineage$/i }).click();
    await expect(page).toHaveURL(/\/en\/teachers$/);
    await expect(menu).not.toHaveAttribute("open", "");
  });

  test("14.10 Donate in the header utility row navigates to /donate", async ({ page }) => {
    await page.locator(".tpl-utility").getByRole("link", { name: /^donate$/i }).click();
    await expect(page).toHaveURL(/\/en\/donate$/);
  });
});

test.describe("Language switcher (14.11 – 14.12b)", () => {
  test("14.11 switching from ja to en updates locale in URL and renders English content", async ({
    page,
  }) => {
    await page.goto("/ja");
    // Language switcher is a Link with aria-label "Switch to English" when current locale is ja
    const enBtn = page.getByRole("link", { name: "Switch to English" });
    await enBtn.click();
    await expect(page).toHaveURL(/\/en/);
  });

  test("14.12 switching locale sets the NEXT_LOCALE cookie", async ({ page, context }) => {
    await page.goto("/ja");
    const enBtn = page.getByRole("link", { name: "Switch to English" });
    await enBtn.click();
    await page.waitForURL(/\/en/, { timeout: 5_000 });

    const cookies = await context.cookies();
    const localeCookie = cookies.find((c) => c.name === "NEXT_LOCALE");
    expect(localeCookie?.value).toBe("en");
  });
});

test.describe("Language switcher – anchors (14.12b)", () => {
  test("14.12b switching locale keeps the path and the #anchor", async ({ page }) => {
    await page.goto("/en/vision#sangha");
    await page.getByRole("link", { name: "日本語に切り替え" }).click();
    await expect(page).toHaveURL(`${BASE}/ja/vision#sangha`);
    await expect(page.locator("#sangha")).toBeInViewport();
  });
});

test.describe("Language switcher – mobile (14.12c)", () => {
  test("14.12c mobile header has a language switcher that keeps the #anchor", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/ja/programs#tsok");
    await page.getByRole("link", { name: "Switch to English" }).click();
    await expect(page).toHaveURL(`${BASE}/en/programs#tsok`);
  });
});

test.describe("Admin locale toggle (14.13)", () => {
  test("14.13 admin locale toggle re-renders labels between ja and en", async ({ browser }) => {
    const ctx = await browser.newContext({
      storageState: "tests/e2e/.auth/admin.json",
    });
    const page = await ctx.newPage();
    await page.goto("/admin");

    // Find the locale toggle (ja/en buttons in admin header)
    const jaBtn = page.getByRole("button", { name: /^ja$/i }).or(
      page.getByRole("button", { name: /日本語/i })
    );
    const enBtn = page.getByRole("button", { name: /^en$/i }).or(
      page.getByRole("button", { name: /English/i })
    );

    // Switch to English
    if (await enBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await enBtn.click();
      await expect(page.getByText("Dashboard")).toBeVisible({ timeout: 5_000 });
    }

    // Switch to Japanese
    if (await jaBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await jaBtn.click();
      await expect(page.getByText("ダッシュボード")).toBeVisible({ timeout: 5_000 });
    }

    await ctx.close();
  });
});
