import { defineConfig, devices } from "@playwright/test";
const port = process.env.HOOD_TEST_PORT === "3000" ? 3000 : 3100;
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run dev -- --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      COURSE_DEMO: "true", LLM_MODE: "fixture",
      NEXT_PUBLIC_SUPABASE_URL: "https://hoodfixture.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_" + "fixture",
    },
  },
});
