import { defineConfig, devices } from "@playwright/test";

// Visual regression for the template v1 migration. Separate from the e2e
// config: capturing the template reference needs no database.
// See docs/template-v1-visual-regression.md.
export default defineConfig({
  testDir: "./tests/visual",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${process.env.TEMPLATE_PORT ?? 8000}`,
    contextOptions: { reducedMotion: "reduce" },
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node tests/visual/template-server.mjs ${process.env.TEMPLATE_PORT ?? 8000}`,
    url: `http://localhost:${process.env.TEMPLATE_PORT ?? 8000}/index.html`,
    reuseExistingServer: !process.env.CI,
  },
});
