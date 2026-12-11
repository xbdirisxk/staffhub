"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { CodeField } from "@/components/form/code-field";
import { FormAlert } from "@/components/form/form-alert";
import { SubmitButton } from "@/components/form/submit-button";
import { TextLink } from "@/components/ui/text-link";
import { useVerifyTwoStepCode } from "@/features/auth/hooks";
import { markActive } from "@/features/auth/idle-clock";
import { codeSchema, type CodeInput } from "@/features/auth/schema";

import { AuthCard, Strong } from "./auth-card";
import { BackLink } from "./back-link";

type TwoStepScreenProps = {
  // The email of the person who has just passed the password step.
  email: string;
};

// Second step of signing in: a code from the person's authenticator app.
export function TwoStepScreen({ email }: TwoStepScreenProps) {
  const router = useRouter();
  const verifyCode = useVerifyTwoStepCode();
  const [formError, setFormError] = useState("");
  const form = useForm<CodeInput>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  async function onSubmit(values: CodeInput) {
    setFormError("");
    const result = await verifyCode.mutateAsync(values);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    // Start the idle timer from now, not from an earlier visit.
    markActive();
    router.push(result.data.next);
  }

  return (
    <AuthCard
      top={<BackLink href="/sign-in">Back to sign in</BackLink>}
      title="Two-step verification"
      lead="Enter the 6-digit code from your authenticator app."
    >
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <Controller
          control={form.control}
          name="code"
          render={({ field, fieldState }) => (
            <CodeField
              label="Verification code"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              autoFocus
            />
          )}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Verify and sign in
        </SubmitButton>
      </form>

      <div className="flex flex-col gap-1.5 text-muted-foreground">
        <p>
          Lost your phone? Ask your administrator to reset your two-step
          verification.
        </p>
        <p>
          Signing in as <Strong>{email}</Strong>.{" "}
          <TextLink href="/sign-in">Not you?</TextLink>
        </p>
      </div>
    </AuthCard>
  );
}
