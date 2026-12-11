import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * The only file that reads the Supabase SECRET key (ADR-025).
 *
 * The secret key skips every database rule and can manage anyone's sign-in.
 * So this file is kept narrow on purpose:
 * - It only ever runs on the server ("server-only" above stops a build that
 *   tries to send this file to the browser).
 * - It never exports the client. It exports one small function for each
 *   Supabase Auth admin call the app needs, and nothing else. Nobody can use
 *   the key to read a table or a stored file by importing this file.
 * - Only the user-management actions (src/features/users/actions/) may import
 *   it. ESLint blocks every other import (eslint.config.mjs).
 * - Call these functions only AFTER the action has checked who is asking and
 *   can() allows it.
 *
 * When a call fails, these functions report Supabase's error CODE, never its
 * message, because a message can hold an email address.
 */

// Supabase blocks a sign-in for a length of time and has no "for ever".
// This is one hundred years, written in hours as Supabase expects.
const BLOCK_FOR_EVER = "876000h";
const NO_BLOCK = "none";

function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    // A plain Error, so the browser only sees a general message. The fix is
    // to add SUPABASE_SECRET_KEY to .env.local and restart the server.
    throw new Error("The server has no Supabase secret key");
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      // This client is not a signed-in person, so it keeps no session.
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export type InvitationResult =
  | { ok: true; userId: string }
  // errorCode is Supabase's code, for example "email_exists".
  | { ok: false; errorCode: string | undefined };

/**
 * Creates a sign-in for this email and emails the person an invitation link.
 * If the email cannot be sent, Supabase creates nothing.
 */
export async function sendInvitation(
  email: string,
  fullName: string,
): Promise<InvitationResult> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });

  if (error) {
    return { ok: false, errorCode: error.code };
  }
  return { ok: true, userId: data.user.id };
}

/**
 * Emails a new invitation link to a person who has not opened their first
 * one. Inviting the same email again is how Supabase sends a new link.
 */
export async function resendInvitation(
  email: string,
): Promise<InvitationResult> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email);

  if (error) {
    return { ok: false, errorCode: error.code };
  }
  return { ok: true, userId: data.user.id };
}

/**
 * Removes a sign-in that was created by an invitation a moment ago, when the
 * rest of the invitation failed. Never call it for an account that has a
 * staff_user row: that would delete somebody's account.
 *
 * As a second guard it refuses any account that has ever signed in, so a
 * mistake elsewhere cannot delete a working account.
 */
export async function removeInvitedSignIn(userId: string): Promise<void> {
  const admin = createAdminClient();

  const { data: found, error: findError } =
    await admin.auth.admin.getUserById(userId);
  if (findError) {
    throw new Error(`Could not read the sign-in (${describeCode(findError)})`);
  }
  if (found.user.last_sign_in_at) {
    throw new Error("Refused to remove a sign-in that has been used");
  }

  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    throw new Error(`Could not remove the sign-in (${describeCode(error)})`);
  }
}

/**
 * Blocks a person's sign-in when their account is deactivated. They cannot
 * sign in again, and a session that is still open ends when its token next
 * needs renewing (within 5 minutes, jwt_expiry in supabase/config.toml).
 */
export async function blockSignIn(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: BLOCK_FOR_EVER,
  });

  if (error) {
    throw new Error(`Could not block the sign-in (${describeCode(error)})`);
  }
}

/** Lets a reactivated person sign in again. */
export async function unblockSignIn(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: NO_BLOCK,
  });

  if (error) {
    throw new Error(`Could not unblock the sign-in (${describeCode(error)})`);
  }
}

/**
 * Removes a person's authenticator app, for example after they lose their
 * phone. The next time they sign in with their password, they are asked to
 * set an app up again.
 */
export async function removeAuthenticatorApps(userId: string): Promise<void> {
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });
  if (error) {
    throw new Error(
      `Could not read the two-step setup (${describeCode(error)})`,
    );
  }

  // A "factor" is one authenticator app. A person has at most one.
  for (const factor of data.factors) {
    const { error: deleteError } = await admin.auth.admin.mfa.deleteFactor({
      userId,
      id: factor.id,
    });
    if (deleteError) {
      throw new Error(
        `Could not reset two-step (${describeCode(deleteError)})`,
      );
    }
  }
}

// Signing a person out everywhere after a two-step reset is not done here:
// Supabase's admin sign-out needs the person's own session token, not their
// id. The database function app.end_sessions_of does it instead, called by
// the reset-two-step action.

function describeCode(error: { code?: string }): string {
  return error.code ?? "no error code";
}
