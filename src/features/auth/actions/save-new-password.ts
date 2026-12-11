"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { getSignedInUser } from "../data";
import { CHECK_FIELD_ERROR, passwordErrorMessage } from "../error-messages";
import { canSetNewPassword } from "../link-age";
import { containsNameOrEmail, newPasswordSchema } from "../schema";

/**
 * Saves a new password for a person who came from a reset link.
 *
 * It only works for a short time after the person opened an emailed link.
 * That is read from the signed session token, so it cannot be faked. Anyone
 * else is sent to the "expired" page.
 *
 * Supabase guards this too: it refuses to change a password without the
 * current one unless the session began with an emailed link
 * (require_current_password in supabase/config.toml).
 *
 * After saving, the person is signed out on every device and sent to sign in.
 */
export const saveNewPassword = createAction(
  newPasswordSchema,
  async ({ password }) => {
    const user = await getSignedInUser();
    if (!user) {
      return { next: "/reset-password/expired" };
    }
    if (!canSetNewPassword(user.emailLinkOpenedAt, new Date())) {
      return { next: "/reset-password/expired" };
    }

    if (containsNameOrEmail(password, user.name, user.email)) {
      throw new ActionError(CHECK_FIELD_ERROR, {
        password: ["Leave your name and email out of the password"],
      });
    }

    const supabase = await createClient();

    // Supabase also checks the length here, and refuses common or leaked
    // passwords.
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      // A person with two-step must enter their code before a new password.
      if (error.code === "insufficient_aal") {
        return { next: "/sign-in/two-step" };
      }
      throw new ActionError(CHECK_FIELD_ERROR, {
        password: [passwordErrorMessage(error.code)],
      });
    }

    // "global" ends this person's sessions on every device.
    await supabase.auth.signOut({ scope: "global" });

    return { next: "/sign-in?notice=password-saved" };
  },
);
