import { defineConfig, devices } from "@playwright/test";
import { readFileSync } from "fs";
import path from "path";
import { assertSafeDatabase } from "./tests/e2e/db-guard";

// Load .env.local into process.env so globalSetup can read ADMIN_EMAIL /
// ADMIN_PASSWORD without requiring them to be pre-exported in the shell.
try {
  const content = readFileSync(path.join(__dirname, ".env.local"), "utf-8");
  for (const line of content.split("\n")) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (match) {
      const key = (match[1] ?? "").trim();
      const val = (match[2] ?? "").trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) process.env[key] = val;
    }
  }
} catch {
  // .env.local not present — env vars must be set externally
}

// Stop before the dev server starts if the target database isn't confirmed
// as disposable. See tests/e2e/db-guard.ts.
assertSafeDatabase();

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    // Lets a machine with a preinstalled Chromium (e.g. the cloud container)
    // run the suite without downloading Playwright's pinned build.
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : {},
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // CI builds first (see .github/workflows/ci.yml) and tests the
    // production server, which caches pages like the live site does.
    command: process.env.CI ? "pnpm start" : "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
