"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { getSignedInUser } from "../data";
import {
  CHECK_FIELD_ERROR,
  codeErrorMessage,
  SESSION_ENDED_ERROR,
} from "../error-messages";
import { canSetNewPassword } from "../link-age";
import { codeSchema } from "../schema";

/**
 * Step 2 of signing in: checks the 6-digit code from the authenticator app.
 *
 * When the code is right, Supabase raises the session to the "full" level and
 * the person can use the app.
 *
 * Returns the page to go to next: the home page, or the new-password page for
 * a person who came from a reset link.
 */
export const verifyTwoStepCode = createAction(codeSchema, async ({ code }) => {
  const user = await getSignedInUser();
  if (!user) {
    throw new ActionError(SESSION_ENDED_ERROR);
  }

  const supabase = await createClient();

  const { data: factors, error: factorsError } =
    await supabase.auth.mfa.listFactors();
  if (factorsError) {
    throw new ActionError(SESSION_ENDED_ERROR);
  }

  const authenticator = factors.totp[0];
  if (!authenticator) {
    throw new ActionError(
      "Two-step verification is not set up for this account. Sign in again to set it up.",
    );
  }

  // One call asks for a check and answers it. Supabase wants both to come
  // from the same place, so they must not be split across two requests.
  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId: authenticator.id,
    code,
  });
  if (error) {
    throw new ActionError(CHECK_FIELD_ERROR, {
      code: [codeErrorMessage(error.code)],
    });
  }

  // A person who opened a reset link a moment ago is here to set a new
  // password, not to use the app.
  if (canSetNewPassword(user.emailLinkOpenedAt, new Date())) {
    return { next: "/reset-password" };
  }

  return { next: "/" };
});
