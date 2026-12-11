import { describe, expect, test } from "vitest";

import { formatDay, formatLastActive, formatShortDay } from "./format";

// Monday 16 November 2026, 14:30 in London (winter, so London time is UTC).
const NOW = new Date("2026-11-16T14:30:00Z");

describe("formatDay", () => {
  test("writes the day, the short month and the year", () => {
    expect(formatDay("2026-03-12T10:00:00Z")).toBe("12 Mar 2026");
  });

  test("uses the London day, not the UTC day", () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in London (summer time).
    expect(formatDay("2026-06-30T23:30:00Z")).toBe("1 Jul 2026");
  });
});

describe("formatShortDay", () => {
  test("writes the day and the short month", () => {
    expect(formatShortDay("2026-11-02T09:00:00Z")).toBe("2 Nov");
  });
});

describe("formatLastActive", () => {
  test("says Never when there is no date", () => {
    expect(formatLastActive(null, NOW)).toBe("Never");
  });

  test("says Today with the time for the same London day", () => {
    expect(formatLastActive("2026-11-16T09:12:00Z", NOW)).toBe("Today, 09:12");
  });

  test("says Yesterday with the time for the day before", () => {
    expect(formatLastActive("2026-11-15T17:55:00Z", NOW)).toBe(
      "Yesterday, 17:55",
    );
  });

  test("gives the day and the time for an older date this year", () => {
    expect(formatLastActive("2026-10-31T16:20:00Z", NOW)).toBe("31 Oct, 16:20");
  });

  test("gives the day and the year for a date in another year", () => {
    expect(formatLastActive("2025-12-31T16:20:00Z", NOW)).toBe("31 Dec 2025");
  });

  test("uses London time in summer", () => {
    const summerNow = new Date("2026-07-01T12:00:00Z");
    // 08:05 UTC is 09:05 in London in July.
    expect(formatLastActive("2026-07-01T08:05:00Z", summerNow)).toBe(
      "Today, 09:05",
    );
  });
});
