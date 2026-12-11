import { describe, expect, test } from "vitest";

import { branchSchema, setBranchActiveSchema } from "./schema";

describe("branchSchema", () => {
  test("accepts a name and a code, and writes the code in capitals", () => {
    const result = branchSchema.safeParse({
      name: "  Test Branch  ",
      code: " tb1 ",
    });
    expect(result.success && result.data).toEqual({
      name: "Test Branch",
      code: "TB1",
    });
  });

  test("refuses a name that is too short or too long", () => {
    expect(branchSchema.safeParse({ name: "T", code: "TB" }).success).toBe(
      false,
    );
    expect(
      branchSchema.safeParse({ name: "T".repeat(61), code: "TB" }).success,
    ).toBe(false);
  });

  test("refuses a code with spaces, signs or the wrong length", () => {
    expect(branchSchema.safeParse({ name: "Test", code: "T B" }).success).toBe(
      false,
    );
    expect(branchSchema.safeParse({ name: "Test", code: "T-B" }).success).toBe(
      false,
    );
    expect(branchSchema.safeParse({ name: "Test", code: "T" }).success).toBe(
      false,
    );
    expect(
      branchSchema.safeParse({ name: "Test", code: "T".repeat(13) }).success,
    ).toBe(false);
  });
});

describe("setBranchActiveSchema", () => {
  test("needs a real id and a yes or no", () => {
    expect(
      setBranchActiveSchema.safeParse({
        branchId: "00000000-0000-4000-8000-000000000101",
        active: false,
      }).success,
    ).toBe(true);
    expect(
      setBranchActiveSchema.safeParse({ branchId: "north", active: false })
        .success,
    ).toBe(false);
    expect(
      setBranchActiveSchema.safeParse({
        branchId: "00000000-0000-4000-8000-000000000101",
        active: "no",
      }).success,
    ).toBe(false);
  });
});
