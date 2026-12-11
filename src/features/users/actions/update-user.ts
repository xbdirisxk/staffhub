"use server";

import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";

import { findUser, getActingManager } from "../data";
import {
  CANNOT_MANAGE_USER_ERROR,
  CHECK_FIELDS_ERROR,
  ONLY_ADMIN_ADDS_BRANCH_ERROR,
} from "../error-messages";
import { editUserSchema } from "../schema";

/**
 * Changes a user's name and, for an Admin, adds the user to more branches.
 *
 * A role cannot be changed, and a branch cannot be taken away yet
 * (TBC: G24). An email address cannot be changed either.
 *
 * The database checks the rule again and writes the audit entries.
 */
export const updateUser = createAction(editUserSchema, async (input) => {
  const manager = await getActingManager();

  const target = await findUser(manager.user, input.userId);
  if (
    !target ||
    !can(manager.person, "user.manage", { target: target.person })
  ) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  // Only the branches the user does not have yet.
  const newBranchIds: string[] = [];
  for (const branchId of new Set(input.addBranchIds)) {
    if (!target.person.branchIds.includes(branchId)) {
      newBranchIds.push(branchId);
    }
  }

  if (newBranchIds.length > 0) {
    // Only an Admin gives a person another branch (G15).
    if (manager.person.role !== "ADMIN") {
      throw new ActionError(ONLY_ADMIN_ADDS_BRANCH_ERROR);
    }
    // An Admin works across every branch and has none of their own.
    if (target.person.role === "ADMIN") {
      throw new ActionError(CHECK_FIELDS_ERROR, {
        addBranchIds: ["An Admin already works across every branch."],
      });
    }
  }

  const context = await getUserContext(manager.user);
  await withUser(context, async (tx) => {
    if (newBranchIds.length > 0) {
      const branchesFound = await tx.branch.count({
        where: { id: { in: newBranchIds }, active: true, deletedAt: null },
      });
      if (branchesFound !== newBranchIds.length) {
        throw new ActionError(CHECK_FIELDS_ERROR, {
          addBranchIds: ["Choose a branch that is switched on."],
        });
      }
    }

    const changed = await tx.staffUser.updateMany({
      where: { id: target.id },
      data: { fullName: input.fullName },
    });
    // The database changed nothing: its own rule refused.
    if (changed.count === 0) {
      throw new ActionError(CANNOT_MANAGE_USER_ERROR);
    }

    for (const branchId of newBranchIds) {
      await tx.userBranchRole.create({
        data: { userId: target.id, branchId, role: target.person.role },
      });
    }
  });

  return { name: input.fullName };
});
