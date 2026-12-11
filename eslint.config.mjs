import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Two rules guard the Supabase secret key (ADR-025). The key skips every
// database rule, so:
// 1. only src/lib/supabase/admin.ts may read it, and
// 2. only the user-management actions may import admin.ts.

const ADMIN_FILE_MESSAGE =
  "Only the user-management actions (src/features/users/actions/) may import admin.ts, which holds the Supabase secret key (ADR-025).";

// Every way of writing the path to admin.ts in an import.
const adminFileImport = {
  group: [
    "**/supabase/admin",
    "**/supabase/admin.*",
    "**/supabase/**/admin",
    "./admin",
    "./admin.*",
  ],
  message: ADMIN_FILE_MESSAGE,
};

// import("…/supabase/admin") and require("…/supabase/admin"), which the
// import rule above does not see.
const adminFileLoadedAnotherWay = [
  {
    selector: "ImportExpression[source.value=/supabase.*admin/]",
    message: ADMIN_FILE_MESSAGE,
  },
  {
    selector:
      "CallExpression[callee.name='require'][arguments.0.value=/supabase.*admin/]",
    message: ADMIN_FILE_MESSAGE,
  },
];

// Other ways round withUser(): loading the client without "import", reading
// the connection strings, and raw SQL built from a string.
const databaseRulesEverywhere = [
  {
    selector: "ImportExpression[source.value=/db.client|generated.prisma/]",
    message: "Use withUser() from @/lib/db/with-user (ADR-001).",
  },
  {
    selector:
      "CallExpression[callee.name='require'][arguments.0.value=/db.client|generated.prisma/]",
    message: "Use withUser() from @/lib/db/with-user (ADR-001).",
  },
  {
    selector: "MemberExpression[property.name=/^(DATABASE_URL|DIRECT_URL)$/]",
    message:
      "Only src/lib/db/client.ts and prisma.config.ts may read the database connection strings (ADR-001).",
  },
  {
    selector:
      "MemberExpression[property.name=/^\\$(queryRawUnsafe|executeRawUnsafe)$/]",
    message:
      "Raw SQL built from a string can be injected. Use the tagged form: tx.$queryRaw`...`.",
  },
];

const secretKeyRead = {
  selector: "MemberExpression[property.name='SUPABASE_SECRET_KEY']",
  message:
    "Only src/lib/supabase/admin.ts may read SUPABASE_SECRET_KEY (ADR-025).",
};

// The database client (ADR-001). A query made with it directly would skip
// "who is asking?", so only withUser() may import it. Everything else goes
// through withUser().
const databaseClientImport = {
  group: [
    "**/db/client",
    "**/db/client.*",
    "./client",
    "./client.*",
    // The Postgres driver itself: a second way to open a connection.
    "pg",
    "pg-*",
  ],
  message:
    "Only src/lib/db/with-user.ts may import the database client. Use withUser() from @/lib/db/with-user (ADR-001).",
};
const prismaClientImport = {
  group: ["**/generated/prisma/**", "@prisma/client", "@prisma/adapter-pg"],
  // Types are safe: they cannot run a query.
  allowTypeImports: true,
  message:
    "Only src/lib/db/ may create a Prisma client. Use withUser() from @/lib/db/with-user (ADR-001).",
};

// withNoUser() runs a query with nobody signed in. It exists for one thing:
// logging a wrong password. Nothing else may call it.
const withNoUserCall = {
  selector: "CallExpression[callee.name='withNoUser']",
  message:
    "withNoUser() is only for logging a wrong password, in src/features/auth/sign-in-events.ts. Use withUser().",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx,mts,js,mjs}"],
    // The actions that may use admin.ts, and the file's own test.
    ignores: [
      "src/features/users/actions/**",
      "src/lib/supabase/admin.ts",
      "src/lib/supabase/admin.test.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [adminFileImport, databaseClientImport, prismaClientImport],
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...adminFileLoadedAnotherWay,
        ...databaseRulesEverywhere,
        secretKeyRead,
        withNoUserCall,
      ],
    },
  },
  {
    // The one caller of withNoUser(). Every other rule stays on.
    files: ["src/features/auth/sign-in-events.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...adminFileLoadedAnotherWay,
        ...databaseRulesEverywhere,
        secretKeyRead,
      ],
    },
  },
  {
    // The actions may import admin.ts, but still may not read the key itself,
    // and they reach the database through withUser() like everything else.
    files: ["src/features/users/actions/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [databaseClientImport, prismaClientImport] },
      ],
      "no-restricted-syntax": [
        "error",
        ...databaseRulesEverywhere,
        secretKeyRead,
        withNoUserCall,
      ],
    },
  },
  {
    // The two files that make up withUser(). They may use the database
    // client, but not admin.ts.
    files: [
      "src/lib/db/client.ts",
      "src/lib/db/with-user.ts",
      "prisma.config.ts",
    ],
    rules: {
      "no-restricted-imports": ["error", { patterns: [adminFileImport] }],
      "no-restricted-syntax": [
        "error",
        ...adminFileLoadedAnotherWay,
        secretKeyRead,
      ],
    },
  },
  {
    // The browser tests prepare made-up data in the local Supabase copy, as
    // the database owner and with the local keys. They refuse to run against
    // any other address (tests/e2e/support/local-supabase.ts).
    files: ["tests/e2e/**", "playwright.config.ts"],
    rules: {
      "no-restricted-imports": "off",
      "no-restricted-syntax": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by "prisma generate".
    "src/generated/**",
    // Written by Playwright.
    "test-results/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;
