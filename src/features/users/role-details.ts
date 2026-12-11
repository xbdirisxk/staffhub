import type { PillTone } from "@/components/ui/pill";

import type { Role } from "./roles";

// What each role is and what it can do, in words for the screens
// (docs/domain/roles-and-permissions.md).

export const roleTone: Record<Role, PillTone> = {
  HR: "info",
  BRANCH_MANAGER: "teal",
  ADMIN: "note",
};

export type RoleAbilities = {
  can: string[];
  // What the role cannot do, in one line. Empty when there is nothing to say.
  cannot: string;
};

// The short list shown under the invite form, for the chosen role and the
// names of the chosen branches. The names are empty when none is chosen.
export function abilitiesFor(role: Role, branchNames: string): RoleAbilities {
  if (role === "ADMIN") {
    return {
      can: [
        "Work in every branch",
        "Invite and manage every user",
        "Add branches and switch them on or off",
      ],
      cannot: "",
    };
  }

  const branches = branchNames || "their branches";

  if (role === "BRANCH_MANAGER") {
    return {
      can: [
        `Work with the staff records of ${branches}`,
        `Invite and manage the HR users of ${branches}`,
        "Reset an HR user’s two-step verification",
      ],
      cannot: "Not: see other branches, manage other managers or add branches",
    };
  }

  return {
    can: [`Work with the staff records of ${branches}`],
    cannot: "Not: see other branches, invite users or add branches",
  };
}
