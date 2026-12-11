"use server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getUserContext } from "@/features/auth/user-context";
import { getMyProfile, toPerson } from "@/features/users/data";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";

import { ONLY_ADMIN_ERROR } from "../error-messages";
import { branchSchema } from "../schema";

// Prisma's code for "this value must be unique and is already used".
const ALREADY_EXISTS_CODE = "P2002";

/**
 * Adds a branch. Only an Admin may. The database checks that again, fills in
 * who added it and writes the audit entry.
 */
export const createBranch = createAction(branchSchema, async (input) => {
  const user = await getFullySignedInUser();
  const profile = await getMyProfile();
  if (!user || !profile || !can(toPerson(profile), "branch.create")) {
    throw new ActionError(ONLY_ADMIN_ERROR);
  }

  const context = await getUserContext(user);
  try {
    const branch = await withUser(context, (tx) =>
      tx.branch.create({
        data: { name: input.name, code: input.code },
        select: { id: true, name: true },
      }),
    );
    return { id: branch.id, name: branch.name };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === ALREADY_EXISTS_CODE
    ) {
      throw new ActionError(
        "A branch with this name or this code already exists.",
      );
    }
    throw error;
  }
});
