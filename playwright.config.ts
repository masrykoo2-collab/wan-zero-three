import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects: [
    // Mobile — 390px (iPhone 14 Pro equivalent)
    {
      name: "mobile-ar",
      use: {
        ...devices["iPhone 14 Pro"],
        viewport: { width: 390, height: 844 },
        locale: "ar",
      },
    },
    {
      name: "mobile-en",
      use: {
        ...devices["iPhone 14 Pro"],
        viewport: { width: 390, height: 844 },
        locale: "en",
      },
    },
    // Tablet — 768px
    {
      name: "tablet",
      use: {
        viewport: { width: 768, height: 1024 },
      },
    },
    // Desktop — 1440px
    {
      name: "desktop-ar",
      use: {
        viewport: { width: 1440, height: 900 },
        locale: "ar",
      },
    },
    {
      name: "desktop-en",
      use: {
        viewport: { width: 1440, height: 900 },
        locale: "en",
      },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
