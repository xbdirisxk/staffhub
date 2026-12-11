"use server";

import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { forgotPasswordSchema } from "../schema";

/**
 * Asks Supabase to email a password reset link.
 *
 * The answer is the same whether or not the email has an account, and even
 * when the email could not be sent. Otherwise this form could be used to find
 * out who has an account.
 */
export const requestPasswordReset = createAction(
  forgotPasswordSchema,
  async ({ email }) => {
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      // For us only. The code is logged, never the email address.
      console.error("A password reset email was not sent:", error.code);
    }

    return { email };
  },
);
