// The three roles a person can hold in StaffHub. The database uses the same
// three names (the "staff_role" type in prisma/schema.prisma).
//   - ADMIN: works across every branch.
//   - BRANCH_MANAGER: manages the HR users of one or more branches.
//   - HR: works in one or more branches.
// A person holds one kind of role, never a mix (ADR-027).
export const ROLES = ["ADMIN", "BRANCH_MANAGER", "HR"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_NAMES: Record<Role, string> = {
  ADMIN: "Admin",
  BRANCH_MANAGER: "Branch Manager",
  HR: "HR",
};

// A branch as the screens need it: enough to name it and to pick it.
export type BranchSummary = {
  id: string;
  name: string;
  code: string;
};
