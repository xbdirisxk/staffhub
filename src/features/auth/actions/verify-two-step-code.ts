"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { withUser } from "@/lib/db/with-user";

import { getFullySignedInUser, getSignedInUser } from "../data";
import {
  CHECK_FIELD_ERROR,
  codeErrorMessage,
  SESSION_ENDED_ERROR,
} from "../error-messages";
import { canSetNewPassword } from "../link-age";
import { codeSchema } from "../schema";
import type { SignedInUser } from "../session-user";
import { logSignInEvent } from "../sign-in-events";
import { getUserContext } from "../user-context";

// A rare repair. Setting up the authenticator app also marks the account
// active. If that second half failed (the database was unreachable for a
// moment), the person is left "invited" with a working app, and nothing else
// would ever fix it. The database function changes nothing for a person who
// is already active, so it is safe to ask on every sign-in.
async function finishSetupIfLeftHalfDone(user: SignedInUser) {
  try {
    const context = await getUserContext(user);
    await withUser(
      context,
      (tx) => tx.$queryRaw`select app.complete_my_setup()::text`,
    );
  } catch (error) {
    let errorName = "unknown";
    if (error instanceof Error) {
      errorName = error.name;
    }
    console.error(`Could not check the account setup: ${errorName}`);
  }
}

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
    // Only a wrong code is a failed sign-in. "Too many attempts" and an
    // expired check are not logged as one.
    if (error.code === "mfa_verification_failed") {
      await logSignInEvent(user, "LOGIN_FAILED");
    }
    throw new ActionError(CHECK_FIELD_ERROR, {
      code: [codeErrorMessage(error.code)],
    });
  }

  // The session now says "fully signed in". It is read again, because the
  // database checks that level before it accepts either call below.
  const fullySignedInUser = await getFullySignedInUser();
  if (fullySignedInUser) {
    await finishSetupIfLeftHalfDone(fullySignedInUser);
    await logSignInEvent(fullySignedInUser, "LOGIN");
  }

  // A person who opened a reset link a moment ago is here to set a new
  // password, not to use the app.
  if (canSetNewPassword(user.emailLinkOpenedAt, new Date())) {
    return { next: "/reset-password" };
  }

  return { next: "/" };
});
