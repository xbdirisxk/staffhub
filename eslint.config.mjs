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

const secretKeyRead = {
  selector: "MemberExpression[property.name='SUPABASE_SECRET_KEY']",
  message:
    "Only src/lib/supabase/admin.ts may read SUPABASE_SECRET_KEY (ADR-025).",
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
      "no-restricted-imports": ["error", { patterns: [adminFileImport] }],
      "no-restricted-syntax": [
        "error",
        ...adminFileLoadedAnotherWay,
        secretKeyRead,
      ],
    },
  },
  {
    // The actions may import admin.ts, but still may not read the key itself.
    files: ["src/features/users/actions/**"],
    rules: {
      "no-restricted-syntax": ["error", secretKeyRead],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
