"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { GENERAL_ERROR, signInErrorMessage } from "../error-messages";
import { signInSchema } from "../schema";
import { logWrongPassword } from "../sign-in-events";

/**
 * Step 1 of signing in: checks the email and password.
 *
 * When they are right, Supabase sets the session cookie at the "password-only"
 * level. The person can reach nothing but the sign-in pages until the two-step
 * code is accepted.
 *
 * Returns the page to go to next: the two-step page, or two-step setup for a
 * person who has no authenticator app yet.
 */
export const signIn = createAction(
  signInSchema,
  async ({ email, password }) => {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      if (error.code === "invalid_credentials") {
        await logWrongPassword(email);
      }
      throw new ActionError(signInErrorMessage(error.code));
    }

    const { data: factors, error: factorsError } =
      await supabase.auth.mfa.listFactors();
    if (factorsError) {
      throw new ActionError(GENERAL_ERROR);
    }

    if (factors.totp.length > 0) {
      return { next: "/sign-in/two-step" };
    }

    return { next: "/accept-invite/two-step" };
  },
);
