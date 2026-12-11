"use server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getMyProfile, toPerson } from "@/features/users/data";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { can } from "@/lib/permissions";

import { saveCurrentBranch } from "../current-branch";
import { listBranches } from "../data";
import { chooseBranchSchema } from "../schema";

const CANNOT_OPEN_BRANCH_ERROR = "You cannot open this branch.";

/**
 * Sets the branch the signed-in person is working in, from the branch
 * switcher. They must be allowed to open it.
 */
export const chooseBranch = createAction(
  chooseBranchSchema,
  async ({ branchId }) => {
    const user = await getFullySignedInUser();
    const profile = await getMyProfile();
    if (
      !user ||
      !profile ||
      !can(toPerson(profile), "branch.access", { branchId })
    ) {
      throw new ActionError(CANNOT_OPEN_BRANCH_ERROR);
    }

    // An Admin may open any branch, so for them the rule above says yes to
    // any id. The branch must also exist and be switched on.
    const branches = await listBranches(user);
    const branch = branches.find((oneBranch) => oneBranch.id === branchId);
    if (!branch || !branch.active) {
      throw new ActionError(CANNOT_OPEN_BRANCH_ERROR);
    }

    const saved = await saveCurrentBranch(profile.id, branchId);
    if (!saved) {
      throw new ActionError(
        "The branch could not be changed, because the server is missing a setting (BRANCH_COOKIE_SECRET). Tell the system administrator.",
      );
    }

    return null;
  },
);
