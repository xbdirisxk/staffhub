import { describe, expect, test } from "vitest";

import { canSetNewPassword, isResetLinkTooOld } from "./link-age";

const now = new Date("2026-11-15T12:00:00Z");

describe("isResetLinkTooOld", () => {
  test("accepts a link sent 5 minutes ago", () => {
    expect(isResetLinkTooOld("2026-11-15T11:55:00Z", now)).toBe(false);
  });

  test("accepts a link sent 29 minutes ago", () => {
    expect(isResetLinkTooOld("2026-11-15T11:31:00Z", now)).toBe(false);
  });

  test("accepts a link sent exactly 30 minutes ago", () => {
    expect(isResetLinkTooOld("2026-11-15T11:30:00Z", now)).toBe(false);
  });

  test("refuses a link sent 31 minutes ago", () => {
    expect(isResetLinkTooOld("2026-11-15T11:29:00Z", now)).toBe(true);
  });

  test("refuses a link sent yesterday", () => {
    expect(isResetLinkTooOld("2026-11-14T12:00:00Z", now)).toBe(true);
  });

  test("accepts a link stamped a few seconds ahead, as two clocks never agree exactly", () => {
    expect(isResetLinkTooOld("2026-11-15T12:00:20Z", now)).toBe(false);
  });

  test("refuses a link stamped an hour ahead", () => {
    expect(isResetLinkTooOld("2026-11-15T13:00:00Z", now)).toBe(true);
  });

  test("refuses when the sent time is missing", () => {
    expect(isResetLinkTooOld(undefined, now)).toBe(true);
  });

  test("refuses when the sent time cannot be read", () => {
    expect(isResetLinkTooOld("not a date", now)).toBe(true);
  });
});

describe("canSetNewPassword", () => {
  const ONE_MINUTE = 60 * 1000;

  test("allows a person who opened an emailed link 5 minutes ago", () => {
    expect(canSetNewPassword(now.getTime() - 5 * ONE_MINUTE, now)).toBe(true);
  });

  test("allows a person who opened an emailed link 29 minutes ago", () => {
    expect(canSetNewPassword(now.getTime() - 29 * ONE_MINUTE, now)).toBe(true);
  });

  test("refuses a person who opened an emailed link 31 minutes ago", () => {
    expect(canSetNewPassword(now.getTime() - 31 * ONE_MINUTE, now)).toBe(false);
  });

  test("refuses a person who signed in with a password, not a link", () => {
    expect(canSetNewPassword(null, now)).toBe(false);
  });
});
