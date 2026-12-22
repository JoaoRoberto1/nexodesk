import { randomUUID } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

// Inherited by workers and teardown; --list does not create files or a database.
const runId = process.env.NEXODESK_E2E_RUN_ID ?? randomUUID();
process.env.NEXODESK_E2E_RUN_ID = runId;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],
  outputDir: "test-results",
  globalTeardown: "./scripts/e2e-teardown.ts",
  use: {
    baseURL: "http://127.0.0.1:3101",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 1000 },
        ...(process.env.E2E_BROWSER_CHANNEL
          ? { channel: process.env.E2E_BROWSER_CHANNEL }
          : {}),
      },
    },
  ],
  webServer: {
    command: "node scripts/e2e-server.mjs",
    url: "http://127.0.0.1:3101/pt/admin/login",
    timeout: process.env.E2E_SERVER_MODE === "production" ? 240_000 : 120_000,
    reuseExistingServer: false,
    env: { NEXODESK_E2E_RUN_ID: runId },
  },
});
