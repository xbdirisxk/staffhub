import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Unit tests for plain functions. They run in Node, with no browser.
export default defineConfig({
  resolve: {
    // Lets tests use the "@/..." import alias from tsconfig.json.
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    // The second folder holds helpers of the browser tests that are plain
    // functions, such as working out a one-time code.
    include: ["src/**/*.test.ts", "tests/e2e/support/*.test.ts"],
    alias: {
      // "server-only" throws when it is loaded outside a Next.js server build.
      // In tests it is swapped for an empty file, so server code can be tested.
      "server-only": fileURLToPath(
        new URL("./src/test/empty.ts", import.meta.url),
      ),
    },
  },
});
