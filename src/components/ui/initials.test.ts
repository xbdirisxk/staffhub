import { describe, expect, test } from "vitest";

import { initialsOf } from "./initials";

describe("initialsOf", () => {
  test("takes the first letter of the first and last name", () => {
    expect(initialsOf("Hodan Warsame")).toBe("HW");
  });

  test("skips middle names", () => {
    expect(initialsOf("Mary Anne Ellis")).toBe("ME");
  });

  test("gives one letter for a single name", () => {
    expect(initialsOf("System")).toBe("S");
  });

  test("uses capital letters whatever was typed", () => {
    expect(initialsOf("leila farah")).toBe("LF");
  });

  test("ignores extra spaces", () => {
    expect(initialsOf("  Test   Person ")).toBe("TP");
  });

  test("uses the first letter of an email when there is no name", () => {
    expect(initialsOf("alex.sample@example.com")).toBe("A");
  });

  test("gives a question mark for an empty name", () => {
    expect(initialsOf("")).toBe("?");
  });
});
