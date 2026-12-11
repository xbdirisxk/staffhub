import { execSync } from "node:child_process";

import { Client } from "pg";

import { localAppPassword, readLocalSupabase } from "./local-supabase";

// Runs once before the browser tests: brings the local database up to date
// and gives the app's login a password.
export default async function globalSetup() {
  const local = readLocalSupabase();

  // Applies any migration the local database does not have yet. DIRECT_URL is
  // set here to the local address, which wins over .env.local.
  execSync("npx prisma migrate deploy", {
    stdio: "ignore",
    env: { ...process.env, DIRECT_URL: local.ownerDatabaseUrl },
  });

  const owner = new Client({ connectionString: local.ownerDatabaseUrl });
  await owner.connect();
  try {
    // A fixed text made in this file, not input from anyone.
    await owner.query(
      `alter role staffhub_app with password '${localAppPassword()}'`,
    );
  } finally {
    await owner.end();
  }
}
