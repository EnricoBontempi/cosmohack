import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Cloud sessions ship their own Chromium. On a normal computer: npx playwright install chromium
const cloudChromium = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Pixel 7"],
    baseURL: "http://127.0.0.1:5173",
    launchOptions: existsSync(cloudChromium) ? { executablePath: cloudChromium } : {},
  },
  webServer: [
    {
      command: "npx convex dev",
      url: "http://127.0.0.1:3210/version",
      timeout: 90_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 3_000 },
    },
    {
      command: "npx vite --host 127.0.0.1 --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      timeout: 60_000,
    },
  ],
});
