import { defineConfig } from "@playwright/test";

import { loadLocalDemoEnv } from "@repo/playwright-config";

loadLocalDemoEnv();

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/walkthrough.demo.ts",
  workers: 1,
  retries: 0,
  reporter: "list",
  timeout: 120_000,
  outputDir: "test-results/demo",
  use: {
    baseURL: process.env.ADMIN_E2E_BASE_URL,
    viewport: { width: 1200, height: 800 },
    locale: "ko-KR",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    { name: "check", use: { headless: true } },
    { name: "browser", use: { headless: false, viewport: null } },
  ],
  webServer: [
    {
      command: "pnpm --filter web exec next dev --hostname 127.0.0.1 --port 3100",
      url: process.env.WEB_E2E_BASE_URL + "/login",
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "pnpm exec next dev --hostname 127.0.0.1 --port 3101",
      url: process.env.ADMIN_E2E_BASE_URL + "/login",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
