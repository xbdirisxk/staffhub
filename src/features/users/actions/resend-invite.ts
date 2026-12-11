"use server";

import { recordAuditEvent } from "@/features/audit/record-audit-event";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";
import { resendInvitation } from "@/lib/supabase/admin";

import {
  auditBranchFor,
  databaseAllowsManaging,
  findUser,
  getActingManager,
} from "../data";
import {
  CANNOT_MANAGE_USER_ERROR,
  resendErrorMessage,
} from "../error-messages";
import { userIdSchema } from "../schema";

/**
 * Emails a fresh invitation link to a person who has not finished setting up
 * their account. The old link stops working.
 */
export const resendInvite = createAction(userIdSchema, async ({ userId }) => {
  const manager = await getActingManager();

  const target = await findUser(manager.user, userId);
  if (
    !target ||
    !can(manager.person, "user.manage", { target: target.person })
  ) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  if (target.status !== "INVITED") {
    throw new ActionError(
      "This person has already set up their account, so there is no invitation to send again.",
    );
  }

  // The database's own rule, asked before any email goes out.
  if (!(await databaseAllowsManaging(manager.user, target.id))) {
    throw new ActionError(CANNOT_MANAGE_USER_ERROR);
  }

  // One transaction, with the email last: if it cannot be sent, the new
  // date and the audit entry are undone, so the log never says an invitation
  // went out when it did not.
  const context = await getUserContext(manager.user);
  await withUser(context, async (tx) => {
    // The users list shows the day the newest invitation was sent.
    await tx.$queryRaw`select app.mark_invite_resent(${target.id}::uuid)::text`;
    await recordAuditEvent(tx, {
      action: "INVITE_RESENT",
      targetUserId: target.id,
      branchId: auditBranchFor(manager.person, target.person),
    });

    // Inviting an email again sends a new link, as long as the person has
    // not opened the first one.
    const invitation = await resendInvitation(target.email);
    if (!invitation.ok) {
      throw new ActionError(resendErrorMessage(invitation.errorCode));
    }
  });

  return null;
});
