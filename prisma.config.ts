import { existsSync } from "node:fs";

import { defineConfig } from "prisma/config";

// Settings for the Prisma command line (npx prisma ...): where the schema and
// the migrations are, and which database the commands run against.
//
// The commands use DIRECT_URL, the database owner's direct connection, because
// a migration creates tables and rules. The running app never uses it: the app
// uses DATABASE_URL, a login that can do nothing until withUser() says who is
// asking (src/lib/db/client.ts).

// Next.js loads .env.local by itself; the Prisma command line does not.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Empty is fine for "prisma generate", which never connects.
    url: process.env.DIRECT_URL ?? "",
  },
});
