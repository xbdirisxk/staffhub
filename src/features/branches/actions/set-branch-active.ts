"use server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getUserContext } from "@/features/auth/user-context";
import { getMyProfile, toPerson } from "@/features/users/data";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";

import { ONLY_ADMIN_ERROR } from "../error-messages";
import { setBranchActiveSchema } from "../schema";

/**
 * Switches a branch off, or back on. Only an Admin may.
 *
 * While a branch is off, the HR users and Branch Managers assigned to it get
 * nothing from it. Nothing is removed: switching it back on gives everyone
 * their access back (docs/domain/roles-and-permissions.md).
 */
export const setBranchActive = createAction(
  setBranchActiveSchema,
  async ({ branchId, active }) => {
    const user = await getFullySignedInUser();
    const profile = await getMyProfile();
    // Whoever may add a branch may switch one off: the spec names no
    // separate permission for it.
    if (!user || !profile || !can(toPerson(profile), "branch.create")) {
      throw new ActionError(ONLY_ADMIN_ERROR);
    }

    const context = await getUserContext(user);
    const changed = await withUser(context, (tx) =>
      tx.branch.updateMany({
        where: { id: branchId, deletedAt: null },
        data: { active },
      }),
    );
    if (changed.count === 0) {
      throw new ActionError("This branch was not found.");
    }

    return null;
  },
);
