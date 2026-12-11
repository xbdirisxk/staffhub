"use server";

import { recordAuditEvent } from "@/features/audit/record-audit-event";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";
import { removeAuthenticatorApps } from "@/lib/supabase/admin";

import {
  auditBranchFor,
  databaseAllowsManaging,
  findUser,
  getActingManager,
} from "../data";
import { CANNOT_MANAGE_USER_ERROR } from "../error-messages";
import { userIdSchema } from "../schema";

/**
 * Removes a user's authenticator app, for example after they lose their
 * phone. The next time they sign in with their password, they are asked to
 * set an app up again.
 *
 * The person is also signed out everywhere. No row of ours changes, so the
 * audit entry is written here by hand.
 */
export const resetTwoStep = createAction(userIdSchema, async ({ userId }) => {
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

  // TBC: G20. Telling the person by email, and an identity check before the
  // reset, wait for Zak's answer.
  const context = await getUserContext(manager.user);

  // First, every browser the person is signed in on is signed out. Otherwise
  // one that is already open (say on a stolen laptop) would keep full
  // access. This is finished before Supabase is asked to remove the app,
  // because Supabase changes the same sessions and would wait for us.
  // If a later step fails, the person only has to sign in again.
  // That case leaves a sign-out with no audit entry. It is accepted: nothing
  // else about the account has changed, the manager is shown an error and
  // tries again, and writing MFA_RESET here would leave a false entry, in a
  // log that can never be corrected, whenever the reset itself then failed.
  await withUser(
    context,
    (tx) => tx.$queryRaw`select app.end_sessions_of(${target.id}::uuid)::text`,
  );

  // Then one transaction, in this order, so that a reset never happens
  // without its audit entry: if removing the app fails, the entry is undone.
  await withUser(context, async (tx) => {
    await recordAuditEvent(tx, {
      action: "MFA_RESET",
      targetUserId: target.id,
      branchId: auditBranchFor(manager.person, target.person),
    });
    await removeAuthenticatorApps(target.id);
  });

  return null;
});
