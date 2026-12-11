import { defineConfig } from "@playwright/test";

import { readLocalSupabase } from "./tests/e2e/support/local-supabase";

// Browser tests: a real browser signs in and clicks through the app.
//
// They run against the Supabase copy on this computer only (Docker, started
// with "npm run supabase:local"), never the real project. The app is started on
// its own port with the local copy's address and keys, which win over
// anything in .env.local.
//
// Run them with: npm run test:e2e

const local = readLocalSupabase();
const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./tests/e2e/support/global-setup.ts",
  // One at a time: the tests share one database and one sign-in rate limit.
  workers: 1,
  fullyParallel: false,
  // A one-time code lasts 30 seconds, and a test may have to wait for the
  // next one.
  timeout: 120_000,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: `http://localhost:${PORT}/sign-in`,
    timeout: 120_000,
    // Never reuse a server that may be pointed at the real project.
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: local.apiUrl,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: local.publishableKey,
      SUPABASE_SECRET_KEY: local.secretKey,
      DATABASE_URL: local.appDatabaseUrl,
      // The owner's connection is never given to the app.
      DIRECT_URL: "",
      // Made up for the tests: it only stamps the "which branch" cookie of
      // the local copy.
      BRANCH_COOKIE_SECRET: "local-only-branch-cookie-secret-for-tests",
      // The made-up people all have example.com addresses.
      INVITE_EMAIL_DOMAINS: "example.com",
    },
  },
});
