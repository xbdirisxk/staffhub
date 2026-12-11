import "server-only";

import { getFullySignedInUser } from "@/features/auth/data";
import { getUserContext } from "@/features/auth/user-context";
import { withUser } from "@/lib/db/with-user";

import type { BranchSummary, Role } from "./roles";

// Server-only reads about users. Every read here goes through withUser(), so
// the database decides which rows the signed-in person may see.

// The signed-in person's own account in StaffHub.
export type MyProfile = {
  id: string;
  name: string;
  email: string;
  role: Role;
  // The branches the person is assigned to that are switched on, by name.
  // Empty for an Admin, who works across every branch.
  branches: BranchSummary[];
};

/**
 * The signed-in person's profile, or null when they have none they may use.
 *
 * It is null when nobody is fully signed in, when the person has no account
 * in StaffHub, when their account is not active (still invited, or
 * deactivated) and when they hold no role. The database hides an account
 * from its owner in the middle two cases.
 */
export async function getMyProfile(): Promise<MyProfile | null> {
  const user = await getFullySignedInUser();
  if (!user) {
    return null;
  }

  const context = await getUserContext(user);
  const account = await withUser(context, (tx) =>
    tx.staffUser.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        roles: {
          where: { deletedAt: null },
          select: {
            role: true,
            // The database gives no branch for one that is switched off.
            branch: { select: { id: true, name: true, code: true } },
          },
        },
      },
    }),
  );

  if (!account || account.roles.length === 0) {
    return null;
  }

  const branches: BranchSummary[] = [];
  for (const roleRow of account.roles) {
    if (roleRow.branch) {
      branches.push(roleRow.branch);
    }
  }
  branches.sort((first, second) => first.name.localeCompare(second.name));

  return {
    id: account.id,
    name: account.fullName,
    email: account.email,
    // A person holds one kind of role, so every row carries the same one.
    role: account.roles[0].role,
    branches,
  };
}
