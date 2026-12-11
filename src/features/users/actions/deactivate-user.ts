"use server";

import { recordAuditEvent } from "@/features/audit/record-audit-event";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";
import { blockSignIn, unblockSignIn } from "@/lib/supabase/admin";

import {
  auditBranchFor,
  databaseAllowsManaging,
  findUser,
  getActingManager,
} from "../data";
import { CANNOT_MANAGE_USER_ERROR } from "../error-messages";
import { userIdSchema } from "../schema";

/**
 * Switches a user's account off. Nothing is deleted.
 *
 * Two things happen:
 * 1. Supabase blocks the sign-in: the person cannot sign in again, and a
 *    session that is still open ends within five minutes.
 * 2. The account becomes "deactivated". From that moment the database gives
 *    the person no data at all, even inside those five minutes.
 *
 * The account is changed last. If a step fails, the screen still shows the
 * "Deactivate" button, so the manager can simply press it again.
 */
export const deactivateUser = createAction(userIdSchema, async ({ userId }) => {
  const manager = await getActingManager();

  const target = await findUser(manager.user, userId);
  if (
    !target ||
    !can(manager.person, "user.manage", { target: target.person })
  ) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  // The database's own rule, asked before the sign-in is touched.
  if (!(await databaseAllowsManaging(manager.user, target.id))) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  await blockSignIn(target.id);

  // Pressed again after an earlier try that got this far: the account is
  // already off, and the sign-in is now blocked too.
  if (target.status === "DEACTIVATED") {
    return null;
  }

  const context = await getUserContext(manager.user);
  try {
    // Changed as the manager, so the database checks the rule once more and
    // writes the audit entries in their name.
    await withUser(context, async (tx) => {
      const changed = await tx.staffUser.updateMany({
        where: { id: target.id },
        data: { status: "DEACTIVATED" },
      });
      if (changed.count === 0) {
        throw new ActionError(CANNOT_MANAGE_USER_ERROR);
      }

      await recordAuditEvent(tx, {
        action: "USER_DEACTIVATED",
        targetUserId: target.id,
        branchId: auditBranchFor(manager.person, target.person),
      });
    });
  } catch (error) {
    // The database refused, for example because this is the last active
    // Admin. The account is still on, so its sign-in must work again.
    try {
      await unblockSignIn(target.id);
    } catch {
      console.error("Could not unblock a sign-in after a refused deactivation");
    }

    if (error instanceof ActionError) {
      throw error;
    }
    throw new ActionError(
      "This account could not be deactivated. The last active Admin cannot be switched off.",
    );
  }

  return null;
});
