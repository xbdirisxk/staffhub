import { describe, expect, test } from "vitest";

import {
  can,
  canManageSomeUsers,
  rolesThatCanBeGivenBy,
  type Person,
} from "./permissions";

const BRANCH_A = "branch-a";
const BRANCH_B = "branch-b";
const BRANCH_C = "branch-c";

const admin: Person = { id: "admin", role: "ADMIN", branchIds: [] };
const otherAdmin: Person = { id: "admin-2", role: "ADMIN", branchIds: [] };
const managerOfA: Person = {
  id: "manager-a",
  role: "BRANCH_MANAGER",
  branchIds: [BRANCH_A],
};
const managerOfAAndB: Person = {
  id: "manager-ab",
  role: "BRANCH_MANAGER",
  branchIds: [BRANCH_A, BRANCH_B],
};
const managerOfB: Person = {
  id: "manager-b",
  role: "BRANCH_MANAGER",
  branchIds: [BRANCH_B],
};
const hrInA: Person = { id: "hr-a", role: "HR", branchIds: [BRANCH_A] };
const hrInB: Person = { id: "hr-b", role: "HR", branchIds: [BRANCH_B] };
const hrInAAndB: Person = {
  id: "hr-ab",
  role: "HR",
  branchIds: [BRANCH_A, BRANCH_B],
};
// A Branch Manager whose every branch is switched off has no open branch.
const managerOfNothing: Person = {
  id: "manager-none",
  role: "BRANCH_MANAGER",
  branchIds: [],
};

describe("branch.access", () => {
  test("an Admin may open every branch", () => {
    expect(can(admin, "branch.access", { branchId: BRANCH_A })).toBe(true);
    expect(can(admin, "branch.access", { branchId: BRANCH_C })).toBe(true);
  });

  test("a Branch Manager may open only the branches they manage", () => {
    expect(can(managerOfAAndB, "branch.access", { branchId: BRANCH_A })).toBe(
      true,
    );
    expect(can(managerOfAAndB, "branch.access", { branchId: BRANCH_B })).toBe(
      true,
    );
    expect(can(managerOfAAndB, "branch.access", { branchId: BRANCH_C })).toBe(
      false,
    );
  });

  test("an HR user may open only the branches they work in", () => {
    expect(can(hrInA, "branch.access", { branchId: BRANCH_A })).toBe(true);
    expect(can(hrInA, "branch.access", { branchId: BRANCH_B })).toBe(false);
    expect(can(hrInAAndB, "branch.access", { branchId: BRANCH_B })).toBe(true);
  });
});

describe("branch.create", () => {
  test("only an Admin may add a branch", () => {
    expect(can(admin, "branch.create")).toBe(true);
    expect(can(managerOfA, "branch.create")).toBe(false);
    expect(can(hrInA, "branch.create")).toBe(false);
  });
});

describe("user.manage, for an existing user", () => {
  test("nobody manages their own account", () => {
    expect(can(admin, "user.manage", { target: admin })).toBe(false);
    expect(can(managerOfA, "user.manage", { target: managerOfA })).toBe(false);
    expect(can(hrInA, "user.manage", { target: hrInA })).toBe(false);
  });

  test("an Admin manages everyone else", () => {
    expect(can(admin, "user.manage", { target: otherAdmin })).toBe(true);
    expect(can(admin, "user.manage", { target: managerOfA })).toBe(true);
    expect(can(admin, "user.manage", { target: hrInB })).toBe(true);
  });

  test("a Branch Manager manages the HR users of their branches", () => {
    expect(can(managerOfA, "user.manage", { target: hrInA })).toBe(true);
    expect(can(managerOfAAndB, "user.manage", { target: hrInB })).toBe(true);
  });

  test("a Branch Manager manages an HR user who also works elsewhere", () => {
    expect(can(managerOfA, "user.manage", { target: hrInAAndB })).toBe(true);
  });

  test("a Branch Manager does not manage the HR users of another branch", () => {
    expect(can(managerOfA, "user.manage", { target: hrInB })).toBe(false);
  });

  test("a Branch Manager does not manage Branch Managers or Admins", () => {
    expect(can(managerOfA, "user.manage", { target: managerOfAAndB })).toBe(
      false,
    );
    expect(can(managerOfA, "user.manage", { target: managerOfB })).toBe(false);
    expect(can(managerOfA, "user.manage", { target: admin })).toBe(false);
  });

  test("a Branch Manager with no open branch manages nobody", () => {
    expect(can(managerOfNothing, "user.manage", { target: hrInA })).toBe(false);
  });

  test("an HR user manages nobody", () => {
    expect(can(hrInA, "user.manage", { target: hrInAAndB })).toBe(false);
    expect(can(hrInA, "user.manage", { target: managerOfA })).toBe(false);
  });
});

describe("user.manage, for an invitation", () => {
  test("an Admin has no branch and everyone else has at least one", () => {
    expect(
      can(admin, "user.manage", {
        invite: { role: "ADMIN", branchIds: [BRANCH_A] },
      }),
    ).toBe(false);
    expect(
      can(admin, "user.manage", { invite: { role: "HR", branchIds: [] } }),
    ).toBe(false);
    expect(
      can(admin, "user.manage", {
        invite: { role: "BRANCH_MANAGER", branchIds: [] },
      }),
    ).toBe(false);
  });

  test("an Admin may invite any role, into one branch or several", () => {
    expect(
      can(admin, "user.manage", { invite: { role: "ADMIN", branchIds: [] } }),
    ).toBe(true);
    expect(
      can(admin, "user.manage", {
        invite: { role: "BRANCH_MANAGER", branchIds: [BRANCH_A, BRANCH_B] },
      }),
    ).toBe(true);
    expect(
      can(admin, "user.manage", {
        invite: { role: "HR", branchIds: [BRANCH_A, BRANCH_B] },
      }),
    ).toBe(true);
  });

  test("a Branch Manager may invite HR into one branch they manage", () => {
    expect(
      can(managerOfAAndB, "user.manage", {
        invite: { role: "HR", branchIds: [BRANCH_B] },
      }),
    ).toBe(true);
  });

  test("a Branch Manager may not give a new user two branches", () => {
    expect(
      can(managerOfAAndB, "user.manage", {
        invite: { role: "HR", branchIds: [BRANCH_A, BRANCH_B] },
      }),
    ).toBe(false);
  });

  test("a Branch Manager may not invite into a branch they do not manage", () => {
    expect(
      can(managerOfA, "user.manage", {
        invite: { role: "HR", branchIds: [BRANCH_B] },
      }),
    ).toBe(false);
  });

  test("a Branch Manager may not invite a Branch Manager or an Admin", () => {
    expect(
      can(managerOfA, "user.manage", {
        invite: { role: "BRANCH_MANAGER", branchIds: [BRANCH_A] },
      }),
    ).toBe(false);
    expect(
      can(managerOfA, "user.manage", {
        invite: { role: "ADMIN", branchIds: [] },
      }),
    ).toBe(false);
  });

  test("an HR user may invite nobody", () => {
    expect(
      can(hrInA, "user.manage", {
        invite: { role: "HR", branchIds: [BRANCH_A] },
      }),
    ).toBe(false);
  });
});

describe("rolesThatCanBeGivenBy", () => {
  test("an Admin may give every role", () => {
    expect(rolesThatCanBeGivenBy(admin)).toEqual([
      "ADMIN",
      "BRANCH_MANAGER",
      "HR",
    ]);
  });

  test("a Branch Manager may give HR only", () => {
    expect(rolesThatCanBeGivenBy(managerOfA)).toEqual(["HR"]);
  });

  test("a Branch Manager with no open branch, and an HR user, may give none", () => {
    expect(rolesThatCanBeGivenBy(managerOfNothing)).toEqual([]);
    expect(rolesThatCanBeGivenBy(hrInA)).toEqual([]);
  });
});

describe("canManageSomeUsers", () => {
  test("Admins and Branch Managers may open the users pages", () => {
    expect(canManageSomeUsers(admin)).toBe(true);
    expect(canManageSomeUsers(managerOfA)).toBe(true);
    expect(canManageSomeUsers(hrInA)).toBe(false);
    expect(canManageSomeUsers(managerOfNothing)).toBe(false);
  });
});
