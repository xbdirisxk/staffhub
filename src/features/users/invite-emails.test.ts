import { describe, expect, test } from "vitest";

import { isAllowedInviteEmail, parseAllowedDomains } from "./invite-emails";

describe("parseAllowedDomains", () => {
  test("gives no domains when the setting is missing or empty", () => {
    expect(parseAllowedDomains(undefined)).toEqual([]);
    expect(parseAllowedDomains("")).toEqual([]);
    expect(parseAllowedDomains("  ")).toEqual([]);
  });

  test("splits a list at the commas, in lower case, without spaces", () => {
    expect(parseAllowedDomains("Example.com, example.co.uk")).toEqual([
      "example.com",
      "example.co.uk",
    ]);
  });

  test("drops a leading @ sign and empty items", () => {
    expect(parseAllowedDomains("@example.com,,")).toEqual(["example.com"]);
  });
});

describe("isAllowedInviteEmail", () => {
  test("allows any email when no domains are listed", () => {
    expect(isAllowedInviteEmail("anyone@example.org", [])).toBe(true);
  });

  test("allows an email on a listed domain", () => {
    expect(
      isAllowedInviteEmail("test.person@example.com", ["example.com"]),
    ).toBe(true);
  });

  test("ignores capital letters in the email", () => {
    expect(
      isAllowedInviteEmail("Test.Person@Example.com", ["example.com"]),
    ).toBe(true);
  });

  test("refuses an email on another domain", () => {
    expect(
      isAllowedInviteEmail("test.person@example.org", ["example.com"]),
    ).toBe(false);
  });

  test("refuses a domain that only ends with a listed domain", () => {
    expect(
      isAllowedInviteEmail("test.person@notexample.com", ["example.com"]),
    ).toBe(false);
  });
});
