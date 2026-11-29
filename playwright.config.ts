import { defineConfig } from "@playwright/test";

export default defineConfig({
  workers: 1,
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  outputDir: ".next/qa-results",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    channel: process.env.QA_BROWSER_CHANNEL,
  },
});
