"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { withUser } from "@/lib/db/with-user";
import { createClient } from "@/lib/supabase/server";

import { getFullySignedInUser, getSignedInUser } from "../data";
import {
  CHECK_FIELD_ERROR,
  codeErrorMessage,
  GENERAL_ERROR,
  SESSION_ENDED_ERROR,
} from "../error-messages";
import { twoStepSetupSchema } from "../schema";
import { logSignInEvent } from "../sign-in-events";
import { getUserContext } from "../user-context";

/**
 * Finishes two-step setup: checks the first code from the person's
 * authenticator app. When it is right, the factor is switched on for good
 * and an invited person's account becomes active.
 *
 * The person is then signed out and sent to sign in, which proves that their
 * password and their app both work.
 */
export const finishTwoStepSetup = createAction(
  twoStepSetupSchema,
  async ({ factorId, code }) => {
    const user = await getSignedInUser();
    if (!user) {
      throw new ActionError(SESSION_ENDED_ERROR);
    }

    const supabase = await createClient();

    // Supabase checks that the factor belongs to the signed-in person.
    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });
    if (error) {
      throw new ActionError(CHECK_FIELD_ERROR, {
        code: [codeErrorMessage(error.code)],
      });
    }

    // An invited person's account becomes active now. The database only
    // allows it for the person themselves, and only once their authenticator
    // app really works. For a person who is already active (for example after
    // an administrator reset their two-step) it changes nothing.
    //
    // If it fails, the person can type their next code and try again.
    //
    // The code was accepted a moment ago, so the session now says "fully
    // signed in". It is read again here, and not assumed, because the
    // database function checks the same thing.
    const fullySignedInUser = await getFullySignedInUser();
    if (!fullySignedInUser) {
      throw new ActionError(GENERAL_ERROR);
    }
    const context = await getUserContext(fullySignedInUser);
    try {
      await withUser(
        context,
        // The function gives nothing back. "::text" turns that nothing into
        // text, which Prisma can read.
        (tx) => tx.$queryRaw`select app.complete_my_setup()::text`,
      );
    } catch (setupError) {
      let errorName = "unknown";
      if (setupError instanceof Error) {
        errorName = setupError.name;
      }
      console.error(`Could not finish the account setup: ${errorName}`);
      throw new ActionError(GENERAL_ERROR);
    }

    await logSignInEvent(fullySignedInUser, "MFA_ENROLLED");

    await supabase.auth.signOut({ scope: "local" });

    return { next: "/sign-in?notice=setup-done" };
  },
);
