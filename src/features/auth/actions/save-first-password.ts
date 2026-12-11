"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { getSignedInUser } from "../data";
import {
  CHECK_FIELD_ERROR,
  GENERAL_ERROR,
  passwordErrorMessage,
} from "../error-messages";
import { containsNameOrEmail, newPasswordSchema } from "../schema";

/**
 * Saves the first password of a newly invited person.
 *
 * It only works while the account has no authenticator app yet. After that, a
 * password can only be changed through a reset link.
 *
 * Returns the page to go to next: two-step setup.
 */
export const saveFirstPassword = createAction(
  newPasswordSchema,
  async ({ password }) => {
    const user = await getSignedInUser();
    if (!user) {
      throw new ActionError(
        "Your invitation session has run out. Use “Forgot password” on the sign-in page to carry on.",
      );
    }

    // Only a person who came from the link in their email may set a password
    // without typing the current one.
    if (user.emailLinkOpenedAt === null) {
      throw new ActionError(
        "Open the link in your invitation email again to choose a password.",
      );
    }

    const supabase = await createClient();

    const { data: factors, error: factorsError } =
      await supabase.auth.mfa.listFactors();
    if (factorsError) {
      throw new ActionError(GENERAL_ERROR);
    }
    if (factors.totp.length > 0) {
      throw new ActionError(
        "This account is already set up. Use “Forgot password” to change your password.",
      );
    }

    if (containsNameOrEmail(password, user.name, user.email)) {
      throw new ActionError(CHECK_FIELD_ERROR, {
        password: ["Leave your name and email out of the password"],
      });
    }

    // Supabase also checks the length here, and refuses common or leaked
    // passwords.
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      throw new ActionError(CHECK_FIELD_ERROR, {
        password: [passwordErrorMessage(error.code)],
      });
    }

    return { next: "/accept-invite/two-step" };
  },
);
