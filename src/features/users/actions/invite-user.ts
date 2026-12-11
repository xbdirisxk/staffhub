"use server";

import { recordAuditEvent } from "@/features/audit/record-audit-event";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { can } from "@/lib/permissions";
import { removeInvitedSignIn, sendInvitation } from "@/lib/supabase/admin";

import { getActingManager, getAllowedInviteDomains } from "../data";
import {
  CANNOT_GIVE_ROLE_ERROR,
  CHECK_FIELDS_ERROR,
  inviteErrorMessage,
} from "../error-messages";
import { isAllowedInviteEmail } from "../invite-emails";
import { inviteUserSchema } from "../schema";

// Prisma's code for "this value must be unique and is already used".
const ALREADY_EXISTS_CODE = "P2002";

const ALREADY_HAS_ACCOUNT = {
  email: ["This person already has an account."],
};

/**
 * Invites a new user: Supabase creates their sign-in and emails them a link,
 * and we add their account with the role and branches.
 *
 * The steps, in order:
 * 1. Check that the person asking may give this role in these branches.
 * 2. Check the email (an allowed domain, not already a user) and that the
 *    branches exist and are switched on.
 * 3. Send the invitation (this needs the server's secret key).
 * 4. Add the account and its roles as the person asking, in one go, so the
 *    database checks the rule once more and writes the audit entry in their
 *    name.
 */
export const inviteUser = createAction(inviteUserSchema, async (input) => {
  const manager = await getActingManager();

  // Emails are stored in lower case, so the same address cannot be added
  // twice with different capitals.
  const email = input.email.toLowerCase();

  // An Admin has no branch. The same branch chosen twice counts once.
  let branchIds = [...new Set(input.branchIds)];
  if (input.role === "ADMIN") {
    branchIds = [];
  }

  if (
    !can(manager.person, "user.manage", {
      invite: { role: input.role, branchIds },
    })
  ) {
    throw new ActionError(CANNOT_GIVE_ROLE_ERROR);
  }

  // On the live system the list of company email domains must be set, so a
  // forgotten setting never lets an invitation go to a personal address.
  const allowedDomains = getAllowedInviteDomains();
  if (allowedDomains.length === 0 && process.env.NODE_ENV === "production") {
    throw new ActionError(
      "Invitations are switched off, because the server is missing a setting (INVITE_EMAIL_DOMAINS). Tell the system administrator.",
    );
  }

  if (!isAllowedInviteEmail(email, allowedDomains)) {
    throw new ActionError(CHECK_FIELDS_ERROR, {
      email: ["Use a Primeway work email address."],
    });
  }

  // A Branch Manager invites into the one branch they chose, and the
  // database expects them to be "working in" it. An Admin's invitation
  // belongs to no branch.
  let workingBranchId: string | null = null;
  if (manager.person.role !== "ADMIN") {
    workingBranchId = branchIds[0];
  }
  const context = await getUserContext(manager.user, workingBranchId);

  // Before any email is sent: do the branches exist, and is the email free?
  const checked = await withUser(context, async (tx) => {
    const branchesFound = await tx.branch.count({
      where: { id: { in: branchIds }, active: true, deletedAt: null },
    });
    const emailRows = await tx.$queryRaw<
      { taken: boolean }[]
    >`select app.staff_email_exists(${email}) as taken`;

    return { branchesFound, emailTaken: emailRows[0].taken === true };
  });

  if (checked.branchesFound !== branchIds.length) {
    throw new ActionError(CHECK_FIELDS_ERROR, {
      branchIds: ["Choose a branch that is switched on."],
    });
  }
  if (checked.emailTaken) {
    throw new ActionError(CHECK_FIELDS_ERROR, ALREADY_HAS_ACCOUNT);
  }

  // Supabase creates the sign-in and emails the link. If the email cannot be
  // sent, Supabase creates nothing.
  const invitation = await sendInvitation(email, input.fullName);
  if (!invitation.ok) {
    throw new ActionError(inviteErrorMessage(invitation.errorCode));
  }
  const newUserId = invitation.userId;

  try {
    // One transaction: the account, its roles and the audit entry are all
    // saved, or none of them is.
    await withUser(context, async (tx) => {
      await tx.staffUser.create({
        data: {
          id: newUserId,
          fullName: input.fullName,
          email,
          invitedBy: manager.person.id,
        },
      });

      if (input.role === "ADMIN") {
        await tx.userBranchRole.create({
          data: { userId: newUserId, branchId: null, role: "ADMIN" },
        });
      }
      for (const branchId of branchIds) {
        await tx.userBranchRole.create({
          data: { userId: newUserId, branchId, role: input.role },
        });
      }

      await recordAuditEvent(tx, {
        action: "USER_INVITED",
        targetUserId: newUserId,
        branchId: workingBranchId,
      });
    });
  } catch (error) {
    // The account is already there: somebody else invited the same person a
    // moment ago. The sign-in belongs to that invitation, so it must NOT be
    // removed. Removing it would delete their account.
    if (hasErrorCode(error, ALREADY_EXISTS_CODE)) {
      throw new ActionError(CHECK_FIELDS_ERROR, ALREADY_HAS_ACCOUNT);
    }

    // Anything else left a sign-in with no account. Take it away again.
    // Otherwise the emailed link would open an account that can reach
    // nothing, and the email could not be invited again. The helper refuses
    // to remove a sign-in that has ever been used.
    try {
      await removeInvitedSignIn(newUserId);
    } catch {
      console.error("Could not remove the sign-in of a failed invitation");
    }

    throw error;
  }

  return { email };
});

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}
