import { describe, expect, test } from "vitest";

import { editUserSchema, inviteUserSchema, userIdSchema } from "./schema";

const BRANCH_A = "00000000-0000-4000-8000-000000000101";
const BRANCH_B = "00000000-0000-4000-8000-000000000102";
const USER_ID = "00000000-0000-4000-8000-000000000001";

const invite = {
  fullName: "Test Person",
  email: "test.person@example.com",
  role: "HR",
  branchIds: [BRANCH_A],
};

describe("inviteUserSchema", () => {
  test("accepts an HR user with one branch or several", () => {
    expect(inviteUserSchema.safeParse(invite).success).toBe(true);
    expect(
      inviteUserSchema.safeParse({ ...invite, branchIds: [BRANCH_A, BRANCH_B] })
        .success,
    ).toBe(true);
  });

  test("accepts an Admin with no branch", () => {
    expect(
      inviteUserSchema.safeParse({ ...invite, role: "ADMIN", branchIds: [] })
        .success,
    ).toBe(true);
  });

  test("refuses an HR user or a Branch Manager with no branch", () => {
    const hr = inviteUserSchema.safeParse({ ...invite, branchIds: [] });
    expect(hr.success).toBe(false);
    if (!hr.success) {
      expect(hr.error.issues[0].path).toEqual(["branchIds"]);
      expect(hr.error.issues[0].message).toBe("Choose at least one branch");
    }

    expect(
      inviteUserSchema.safeParse({
        ...invite,
        role: "BRANCH_MANAGER",
        branchIds: [],
      }).success,
    ).toBe(false);
  });

  test("refuses a role that does not exist", () => {
    expect(
      inviteUserSchema.safeParse({ ...invite, role: "OWNER" }).success,
    ).toBe(false);
  });

  test("refuses a branch that is not an id", () => {
    expect(
      inviteUserSchema.safeParse({ ...invite, branchIds: ["north"] }).success,
    ).toBe(false);
  });

  test("refuses an email that is not an email", () => {
    expect(
      inviteUserSchema.safeParse({ ...invite, email: "test.person" }).success,
    ).toBe(false);
  });

  test("trims the name and refuses one that is too short or too long", () => {
    const trimmed = inviteUserSchema.safeParse({
      ...invite,
      fullName: "  Test Person  ",
    });
    expect(trimmed.success && trimmed.data.fullName).toBe("Test Person");

    expect(
      inviteUserSchema.safeParse({ ...invite, fullName: " T " }).success,
    ).toBe(false);
    expect(
      inviteUserSchema.safeParse({ ...invite, fullName: "T".repeat(81) })
        .success,
    ).toBe(false);
  });
});

describe("editUserSchema", () => {
  test("accepts a new name with no branch to add", () => {
    expect(
      editUserSchema.safeParse({
        userId: USER_ID,
        fullName: "Test Person",
        addBranchIds: [],
      }).success,
    ).toBe(true);
  });

  test("refuses a user id that is not an id", () => {
    expect(
      editUserSchema.safeParse({
        userId: "1",
        fullName: "Test Person",
        addBranchIds: [],
      }).success,
    ).toBe(false);
  });
});

describe("userIdSchema", () => {
  test("accepts an id and refuses anything else", () => {
    expect(userIdSchema.safeParse({ userId: USER_ID }).success).toBe(true);
    expect(userIdSchema.safeParse({ userId: "" }).success).toBe(false);
  });
});
