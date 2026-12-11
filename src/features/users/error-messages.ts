// The messages the users screens show when something is refused.
//
// The two functions turn Supabase's error codes for an invitation into words.
// The full list of codes is at
// https://supabase.com/docs/guides/auth/debugging/error-codes

const GENERAL_INVITE_ERROR =
  "The invitation could not be sent. Please try again.";

// For sending a new invitation.
export function inviteErrorMessage(code: string | undefined): string {
  // Emails go through Primeway's own email service (Resend), which sends to
  // any address. Supabase only gives this code when that service has been
  // switched off and its own test service, which sends to members of the
  // Supabase project only, is used in its place.
  if (code === "email_address_not_authorized") {
    return "The email could not be sent, because Primeway’s email service is not connected. Tell the system administrator.";
  }
  if (code === "over_email_send_rate_limit") {
    return "Too many emails were sent in the last hour. Wait a while, then try again.";
  }
  // We check our own list of users first, so this only happens for a sign-in
  // that was made in the Supabase dashboard and never got a account here.
  if (code === "email_exists") {
    return "This email already has a sign-in that was made outside this system. It must be removed in Supabase before the person can be invited.";
  }
  if (code === "email_address_invalid") {
    return "The email was refused. Enter a real email address.";
  }
  return GENERAL_INVITE_ERROR;
}

// What a Branch Manager is told when an invitation fails for a reason that
// could depend on people in branches they do not manage. Every such failure
// gives this same message, so it cannot be used to find out whether an email
// belongs to somebody in another branch (G29).
export const NEUTRAL_INVITE_ERROR =
  "We could not invite this email. Ask an Admin.";

const ALREADY_HAS_ACCOUNT_MESSAGE = "This person already has an account.";

export type InviteFailure =
  // The email already has an account. "visibleToInviter" is true when the
  // person asking can already see that account in their own users list.
  | { kind: "emailTaken"; visibleToInviter: boolean }
  // Supabase could not send the invitation.
  | { kind: "sendFailed"; code: string | undefined };

export type InviteRefusal = {
  message: string;
  // The message to show under the email box, when there is one.
  emailFieldMessage: string | null;
};

// Chooses what the person who sent an invitation is told when it fails.
// An Admin sees every user, so an Admin gets the exact reason. A Branch
// Manager gets the exact reason only for a person they can already see.
export function inviteRefusal(
  inviterIsAdmin: boolean,
  failure: InviteFailure,
): InviteRefusal {
  if (failure.kind === "emailTaken") {
    if (inviterIsAdmin || failure.visibleToInviter) {
      return {
        message: CHECK_FIELDS_ERROR,
        emailFieldMessage: ALREADY_HAS_ACCOUNT_MESSAGE,
      };
    }
    return { message: NEUTRAL_INVITE_ERROR, emailFieldMessage: null };
  }

  if (inviterIsAdmin) {
    return {
      message: inviteErrorMessage(failure.code),
      emailFieldMessage: null,
    };
  }
  return { message: NEUTRAL_INVITE_ERROR, emailFieldMessage: null };
}

// For sending an invitation again.
export function resendErrorMessage(code: string | undefined): string {
  // Supabase refuses a second invitation once the first link was opened.
  if (code === "email_exists") {
    return "This person has already opened their invitation. They can sign in, or choose “Forgot password” on the sign-in page.";
  }
  return inviteErrorMessage(code);
}

// For every action on the users screens.
export const NOT_MANAGER_ERROR =
  "Only an Admin or a Branch Manager can do this. If you are one, sign in again.";
export const CANNOT_MANAGE_USER_ERROR =
  "You cannot change this user. They may be outside your branches, or the account may be your own.";
export const CANNOT_GIVE_ROLE_ERROR =
  "You cannot give this role or branch. A Branch Manager can only add HR users to one branch they manage.";
export const ONLY_ADMIN_ADDS_BRANCH_ERROR =
  "Only an Admin can add a person to another branch.";
export const CHECK_FIELDS_ERROR = "Check the highlighted field and try again.";
