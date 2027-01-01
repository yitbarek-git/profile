import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: true,
  workers: 2,
  reporter: "line",
  use: {
    baseURL: "http://localhost:4173",
    channel: "chrome",
  },
  webServer: {
    command: "npx serve -l 4173 out",
    port: 4173,
    reuseExistingServer: true,
  },
});
