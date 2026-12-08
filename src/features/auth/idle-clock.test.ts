import { describe, expect, test } from "vitest";

import { isIdleTooLong } from "./idle-clock";

const ONE_MINUTE = 60 * 1000;
const now = Date.parse("2026-11-15T12:00:00Z");

describe("isIdleTooLong", () => {
  test("is false after 1 idle minute", () => {
    expect(isIdleTooLong(now - 1 * ONE_MINUTE, now)).toBe(false);
  });

  test("is false after 11 hours and 59 minutes idle", () => {
    expect(isIdleTooLong(now - 719 * ONE_MINUTE, now)).toBe(false);
  });

  test("is true after exactly 12 idle hours", () => {
    expect(isIdleTooLong(now - 720 * ONE_MINUTE, now)).toBe(true);
  });

  test("is true after 24 idle hours", () => {
    expect(isIdleTooLong(now - 1440 * ONE_MINUTE, now)).toBe(true);
  });
});
