import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

// The web app's connection to the database.
//
// It signs in with DATABASE_URL, the "staffhub_app" login. On its own that
// login can read and change nothing. withUser() (./with-user.ts) is the only
// file allowed to import this client: it says who the signed-in person is and
// switches to the "authenticated" role, so the database's access rules decide
// what each query may touch. ESLint blocks every other import.
//
// The database owner's connection (DIRECT_URL) is never used by the web app.

let client: PrismaClient | undefined;

export function getAppClient(): PrismaClient {
  if (client) {
    return client;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("The server has no DATABASE_URL");
  }

  // One client for the whole server process. It keeps a small pool of
  // connections and reuses them between requests.
  client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  return client;
}
