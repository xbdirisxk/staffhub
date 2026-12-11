import { expect, test } from "vitest";

import { msUntilNextCode, oneTimeCode } from "./one-time-code";

// The example key and times from the standard (RFC 6238, appendix B). The key
// is the text "12345678901234567890" written in base32.
const EXAMPLE_KEY = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

test("gives the codes the standard gives", () => {
  expect(oneTimeCode(EXAMPLE_KEY, 59_000)).toBe("287082");
  expect(oneTimeCode(EXAMPLE_KEY, 1_111_111_109_000)).toBe("081804");
  expect(oneTimeCode(EXAMPLE_KEY, 2_000_000_000_000)).toBe("279037");
});

test("ignores spaces and small letters in the key", () => {
  expect(oneTimeCode("gezd gnbv gy3t qojq gezd gnbv gy3t qojq", 59_000)).toBe(
    "287082",
  );
});

test("says how long the current code lasts", () => {
  expect(msUntilNextCode(0)).toBe(30_000);
  expect(msUntilNextCode(29_000)).toBe(1_000);
});
