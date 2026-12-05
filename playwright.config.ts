import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3105",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npx next start -p 3105 -H 127.0.0.1",
    url: "http://127.0.0.1:3105/api/health",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ...process.env,
      PORT: "3105",
      PGLITE_DATA_DIR: "memory",
      DATABASE_URL: "",
      AUTH_SECRET: "sartarosh-e2e-secret",
      ADMIN_EMAIL: "admin@sartarosh.uz",
      ADMIN_PASSWORD: "sartarosh-admin-2026",
      GEMINI_API_KEY: "",
      GROQ_API_KEY: "",
      TELEGRAM_BOT_TOKEN: "",
      TELEGRAM_ADMIN_CHAT_ID: "",
      NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3105",
    },
  },
});
