import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "tests/payments-e2e",
  workers: 1,
  use: { baseURL: "http://localhost:3101", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: "npm run start -- --port 3101",
    url: "http://localhost:3101",
    reuseExistingServer: false,
    env: {
      RAZORPAY_KEY_ID: "rzp_test_ui_placeholder",
      RAZORPAY_KEY_SECRET: "ui-test-not-a-real-secret",
      RAZORPAY_WEBHOOK_SECRET: "ui-test-not-a-real-webhook-secret",
    },
  },
});
