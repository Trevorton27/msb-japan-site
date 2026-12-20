/**
 * Tests: 9.5 – 9.7  Donations (public form + admin list)
 */
import { test, expect } from "./fixtures";

test.describe("Donations", () => {
  test("9.5 donation form validates required fields before submit", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto("/en/donate");

    // Click donate without filling the email
    const donateBtn = page.getByRole("button", { name: /donate|寄付する/i });
    await donateBtn.click();

    // Email field should be in an invalid state (native validation or custom error)
    const emailInput = page.locator('input[name="email"], input[type="email"]');
    const isInvalid = await emailInput.evaluate(
      (el: HTMLInputElement) => !el.validity.valid
    ).catch(() => false);
    const hasError = await page
      .getByText(/email.*required|メールアドレス|invalid/i)
      .isVisible({ timeout: 3_000 })
      .catch(() => false);
    expect(isInvalid || hasError).toBeTruthy();
    await ctx.close();
  });

  test("9.6 selecting 'recurring' changes the UI label/description", async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto("/en/donate");

    const monthly = page.getByRole("radio", { name: "Monthly", exact: true });
    await monthly.check();
    await expect(monthly).toBeChecked();
    // The submit button switches to the monthly wording ("Donate ¥… / mo").
    await expect(page.getByRole("button", { name: /^Donate ¥[\d,]+ \/ mo$/ })).toBeVisible();
    await ctx.close();
  });

  test("9.7 admin donations list renders without error", async ({ adminPage: page }) => {
    await page.goto("/admin/donations");
    await expect(page).toHaveURL(/\/admin\/donations/);
    const tableOrEmpty = page
      .locator("table")
      .or(page.getByText(/no donations|寄付が見つかりません/i))
      .first();
    await expect(tableOrEmpty).toBeVisible({ timeout: 8_000 });
  });
});
