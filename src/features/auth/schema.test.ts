import { describe, expect, test } from "vitest";

import {
  containsNameOrEmail,
  emailLinkSchema,
  newPasswordSchema,
  twoStepSetupSchema,
} from "./schema";

describe("containsNameOrEmail", () => {
  test("finds the first name inside the password", () => {
    expect(
      containsNameOrEmail(
        "sample-loves-tea-99",
        "Sample Tester",
        "hw@example.com",
      ),
    ).toBe(true);
  });

  test("finds the surname whatever the letter case", () => {
    expect(
      containsNameOrEmail("my-TESTER-pass", "Sample Tester", "hw@example.com"),
    ).toBe(true);
  });

  test("finds a part of the email name inside the password", () => {
    expect(
      containsNameOrEmail("demo-rides-bikes", "", "demo.example@example.com"),
    ).toBe(true);
  });

  test("accepts a password with no name or email in it", () => {
    expect(
      containsNameOrEmail(
        "purple-kettle-drum-42",
        "Sample Tester",
        "sample.tester@example.com",
      ),
    ).toBe(false);
  });

  test("ignores name parts of one or two letters", () => {
    expect(
      containsNameOrEmail("only-a-yo-password", "Yo Li", "yo.li@example.com"),
    ).toBe(false);
  });

  test("finds each part of a name joined by a hyphen", () => {
    expect(
      containsNameOrEmail(
        "marie-sells-shells",
        "Anne-Marie Cole",
        "amc@example.com",
      ),
    ).toBe(true);
  });

  test("finds each part of an email name joined by an underscore", () => {
    expect(
      containsNameOrEmail("tester-drinks-tea", "", "sample_tester@example.com"),
    ).toBe(true);
  });

  test("finds each part of an email name joined by a plus sign", () => {
    expect(
      containsNameOrEmail(
        "example-plays-chess",
        "",
        "demo+example@example.com",
      ),
    ).toBe(true);
  });
});

describe("newPasswordSchema", () => {
  test("accepts two matching passwords of 12 characters", () => {
    const result = newPasswordSchema.safeParse({
      password: "twelve-chars",
      confirmPassword: "twelve-chars",
    });
    expect(result.success).toBe(true);
  });

  test("refuses a password of 11 characters", () => {
    const result = newPasswordSchema.safeParse({
      password: "eleven-char",
      confirmPassword: "eleven-char",
    });
    expect(result.success).toBe(false);
  });

  test("refuses two passwords that do not match", () => {
    const result = newPasswordSchema.safeParse({
      password: "twelve-chars",
      confirmPassword: "twelve-charz",
    });
    expect(result.success).toBe(false);
  });
});

describe("emailLinkSchema", () => {
  test("accepts an invitation link", () => {
    const result = emailLinkSchema.safeParse({
      tokenHash: "abc123",
      type: "invite",
    });
    expect(result.success).toBe(true);
  });

  test("accepts a reset link", () => {
    const result = emailLinkSchema.safeParse({
      tokenHash: "abc123",
      type: "recovery",
    });
    expect(result.success).toBe(true);
  });

  test("refuses any other kind of link", () => {
    const result = emailLinkSchema.safeParse({
      tokenHash: "abc123",
      type: "signup",
    });
    expect(result.success).toBe(false);
  });

  test("refuses a link with no token", () => {
    const result = emailLinkSchema.safeParse({ tokenHash: "", type: "invite" });
    expect(result.success).toBe(false);
  });
});

describe("twoStepSetupSchema", () => {
  test("accepts a factor id with a 6-digit code", () => {
    const result = twoStepSetupSchema.safeParse({
      factorId: "factor-1",
      code: "123456",
    });
    expect(result.success).toBe(true);
  });

  test("refuses a code of 5 digits", () => {
    const result = twoStepSetupSchema.safeParse({
      factorId: "factor-1",
      code: "12345",
    });
    expect(result.success).toBe(false);
  });

  test("refuses a missing factor id", () => {
    const result = twoStepSetupSchema.safeParse({
      factorId: "",
      code: "123456",
    });
    expect(result.success).toBe(false);
  });
});
