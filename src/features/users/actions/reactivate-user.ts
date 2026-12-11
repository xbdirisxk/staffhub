"use server";

import { recordAuditEvent } from "@/features/audit/record-audit-event";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";
import { unblockSignIn } from "@/lib/supabase/admin";

import {
  auditBranchFor,
  databaseAllowsManaging,
  findUser,
  getActingManager,
} from "../data";
import { CANNOT_MANAGE_USER_ERROR } from "../error-messages";
import { userIdSchema } from "../schema";

/**
 * Switches a deactivated account back on.
 *
 * The account goes back to what it was ("active" if the person had finished
 * setting up, "invited" if they had not; the database decides which), then
 * Supabase lets the person sign in again.
 *
 * Both happen in one transaction. If a step fails nothing is changed, the
 * screen still shows the "Reactivate" button, and the manager can press it
 * again.
 */
export const reactivateUser = createAction(userIdSchema, async ({ userId }) => {
  const manager = await getActingManager();

  const target = await findUser(manager.user, userId);
  if (
    !target ||
    !can(manager.person, "user.manage", { target: target.person })
  ) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  if (target.status !== "DEACTIVATED") {
    throw new ActionError("This account is not deactivated.");
  }

  // The database's own rule, asked before the sign-in is touched.
  if (!(await databaseAllowsManaging(manager.user, target.id))) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  // Changed as the manager, so the database checks the rule once more and
  // writes the audit entries in their name.
  const context = await getUserContext(manager.user);
  await withUser(context, async (tx) => {
    const changed = await tx.staffUser.updateMany({
      where: { id: target.id },
      // The database turns this into "invited" for a person who never
      // finished setting up.
      data: { status: "ACTIVE" },
    });
    if (changed.count === 0) {
      throw new ActionError(CANNOT_MANAGE_USER_ERROR);
    }

    await recordAuditEvent(tx, {
      action: "USER_REACTIVATED",
      targetUserId: target.id,
      branchId: auditBranchFor(manager.person, target.person),
    });
    // Last, and inside the transaction: if Supabase cannot unblock the
    // sign-in, the account and the audit entry go back to what they were.
    await unblockSignIn(target.id);
  });

  return null;
});
