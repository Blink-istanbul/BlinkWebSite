import { defineConfig } from "@playwright/test";

/** Never against a site somebody works with: scripts/e2e.mjs makes a copy with a database of its own and starts the tests in there. */
const { BLINK_E2E, PORT } = process.env;
if (!BLINK_E2E) throw new Error("The browser tests run in a copy of the site. Start them with: npm run test:e2e");
const base = `http://localhost:${PORT}`;
export default defineConfig({
  testDir: "tests/e2e", globalSetup: "./tests/e2e/setup.ts", outputDir: "test-results", fullyParallel: true, workers: 5, timeout: 45_000, expect: { timeout: 8_000 }, reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: base, channel: "chrome", viewport: { width: 1440, height: 900 }, trace: "retain-on-failure", actionTimeout: 10_000, launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] } },
  projects: [{ name: "sign-in", testMatch: /auth\.setup\.ts/ }, { name: "site", testMatch: /site.*\.spec\.ts/ }, { name: "panel", testMatch: /panel.*\.spec\.ts/, dependencies: ["sign-in"] }],
  webServer: { command: "node scripts/start-local.mjs", url: `${base}/api/health`, reuseExistingServer: false, timeout: 60_000, gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 } },
});
