import { execSync } from "node:child_process";

// The browser tests only ever run against the Supabase copy that
// "npx supabase start" runs on this computer, in Docker. They never use
// .env.local and never touch the real project.
//
// The local copy's address and keys are the same public defaults on every
// computer, so they are not secrets. They are read from the Supabase command
// line here, and not written into the repository.

export type LocalSupabase = {
  apiUrl: string;
  publishableKey: string;
  secretKey: string;
  // The local inbox that catches every email the local copy sends.
  mailboxUrl: string;
  // The database owner's connection, for preparing test data.
  ownerDatabaseUrl: string;
  // The web app's connection: the limited "staffhub_app" login.
  appDatabaseUrl: string;
};

// A password for the local "staffhub_app" login only. The global setup sets
// it on the local database before the tests start.
const LOCAL_APP_PASSWORD = "local-only-password";

let cached: LocalSupabase | undefined;

export function readLocalSupabase(): LocalSupabase {
  if (cached) {
    return cached;
  }

  let output: string;
  try {
    output = execSync("npx supabase status -o env", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    throw new Error(
      "The local Supabase is not running. Start Docker, then run: npm run supabase:local",
    );
  }

  const values = new Map<string, string>();
  for (const line of output.split("\n")) {
    const match = /^([A-Z0-9_]+)="?(.*?)"?$/.exec(line.trim());
    if (match) {
      values.set(match[1], match[2]);
    }
  }

  const apiUrl = requireLocal(values.get("API_URL"), "API_URL");
  const ownerDatabaseUrl = requireLocal(values.get("DB_URL"), "DB_URL");
  const mailboxUrl = requireLocal(values.get("MAILPIT_URL"), "MAILPIT_URL");
  const publishableKey = values.get("PUBLISHABLE_KEY");
  const secretKey = values.get("SECRET_KEY");
  if (!publishableKey || !secretKey) {
    throw new Error("The local Supabase gave no keys. Is it running?");
  }

  const appUrl = new URL(ownerDatabaseUrl);
  appUrl.username = "staffhub_app";
  appUrl.password = LOCAL_APP_PASSWORD;

  cached = {
    apiUrl,
    publishableKey,
    secretKey,
    mailboxUrl,
    ownerDatabaseUrl,
    appDatabaseUrl: appUrl.toString(),
  };
  return cached;
}

export function localAppPassword(): string {
  return LOCAL_APP_PASSWORD;
}

// Stops the run unless the address is on this computer. This is the guard
// that keeps test data out of the real project.
function requireLocal(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`The local Supabase gave no ${name}. Is it running?`);
  }
  const host = new URL(value).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") {
    throw new Error(
      `${name} is not on this computer (${host}). The browser tests refuse to run.`,
    );
  }
  return value;
}
