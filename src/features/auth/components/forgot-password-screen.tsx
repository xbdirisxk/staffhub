"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { FormAlert } from "@/components/form/form-alert";
import { SubmitButton } from "@/components/form/submit-button";
import { TextField } from "@/components/form/text-field";
import { RESET_LINK_MINUTES } from "@/features/auth/constants";
import { useRequestPasswordReset } from "@/features/auth/hooks";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/features/auth/schema";

import { AuthCard, Strong } from "./auth-card";
import { BackLink } from "./back-link";

export function ForgotPasswordScreen() {
  const requestReset = useRequestPasswordReset();
  const [formError, setFormError] = useState("");
  // Empty until the request has been sent. Then it holds the email used.
  const [sentToEmail, setSentToEmail] = useState("");
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setFormError("");
    const result = await requestReset.mutateAsync(values);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    setSentToEmail(result.data.email);
  }

  const backLink = <BackLink href="/sign-in">Back to sign in</BackLink>;

  if (sentToEmail) {
    // The wording does not say whether the account exists, so nobody can use
    // this screen to find out who has an account.
    return (
      <AuthCard
        top={backLink}
        title="Check your email"
        lead={
          <>
            If <Strong>{sentToEmail}</Strong> has an account, a reset link is on
            its way. It works for {RESET_LINK_MINUTES} minutes.
          </>
        }
      >
        <p className="text-muted-foreground">
          Nothing after a few minutes? Check your junk folder, then ask your
          administrator.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      top={backLink}
      title="Forgot your password?"
      lead={`We will email a link to set a new one. It works for ${RESET_LINK_MINUTES} minutes.`}
    >
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <TextField
          label="Work email"
          type="email"
          autoComplete="email"
          placeholder="name@primewaycare.com"
          error={form.formState.errors.email?.message}
          {...form.register("email")}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Email me a reset link
        </SubmitButton>
      </form>

      <p className="text-muted-foreground">
        Your two-step verification stays the same.
      </p>
    </AuthCard>
  );
}
