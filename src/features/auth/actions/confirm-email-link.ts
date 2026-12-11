"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { GENERAL_ERROR } from "../error-messages";
import { isResetLinkTooOld } from "../link-age";
import { emailLinkSchema } from "../schema";

/**
 * Uses the one-time token from an emailed invitation or reset link.
 *
 * It runs when the person presses "Continue", not when the link is opened.
 * Email scanners open links before people do, and would use the token up.
 *
 * A good token gives a "password-only" session, and Supabase records in the
 * session that it began with an emailed link. Returns the page to go to next,
 * or the "expired" page when the token is wrong, used or too old.
 */
export const confirmEmailLink = createAction(
  emailLinkSchema,
  async ({ tokenHash, type }) => {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (type === "invite") {
      if (error || !data.user) {
        return { next: "/accept-invite/expired" };
      }
      return { next: "/accept-invite" };
    }

    // From here on it is a password reset link.
    if (error || !data.user) {
      return { next: "/reset-password/expired" };
    }

    // Supabase accepts a link for 24 hours. Reset links must stop sooner.
    if (isResetLinkTooOld(data.user.recovery_sent_at, new Date())) {
      await supabase.auth.signOut({ scope: "local" });
      return { next: "/reset-password/expired" };
    }

    const { data: factors, error: factorsError } =
      await supabase.auth.mfa.listFactors();
    if (factorsError) {
      throw new ActionError(GENERAL_ERROR);
    }

    // A person with two-step must enter their code before the new password.
    if (factors.totp.length > 0) {
      return { next: "/sign-in/two-step" };
    }

    return { next: "/reset-password" };
  },
);
