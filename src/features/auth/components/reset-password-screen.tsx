"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { FormAlert } from "@/components/form/form-alert";
import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/constants";
import { useSaveNewPassword } from "@/features/auth/hooks";
import {
  containsNameOrEmail,
  newPasswordSchema,
  type NewPasswordInput,
} from "@/features/auth/schema";

import { AuthCard, Strong } from "./auth-card";
import { PasswordRules } from "./password-rules";

type ResetPasswordScreenProps = {
  // The account the reset link belongs to.
  email: string;
  // Empty when no name was stored for the person.
  name: string;
};

export function ResetPasswordScreen({ email, name }: ResetPasswordScreenProps) {
  const router = useRouter();
  const savePassword = useSaveNewPassword();
  const [formError, setFormError] = useState("");
  const form = useForm<NewPasswordInput>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const errors = form.formState.errors;
  const password = useWatch({ control: form.control, name: "password" });

  async function onSubmit(values: NewPasswordInput) {
    setFormError("");

    if (containsNameOrEmail(values.password, name, email)) {
      form.setError("password", {
        message: "Leave your name and email out of the password",
      });
      return;
    }

    const result = await savePassword.mutateAsync(values);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    router.push(result.data.next);
  }

  return (
    <AuthCard
      title="Set a new password"
      lead={
        <>
          For <Strong>{email}</Strong>.
        </>
      }
    >
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div>
          <PasswordField
            label="New password"
            autoComplete="new-password"
            error={errors.password?.message}
            hint="Common passwords are not accepted."
            {...form.register("password")}
          />
          <PasswordRules
            rules={[
              {
                label: `${MIN_PASSWORD_LENGTH}+ characters`,
                isMet: password.length >= MIN_PASSWORD_LENGTH,
              },
              {
                label: "Not your name or email",
                isMet:
                  password.length > 0 &&
                  !containsNameOrEmail(password, name, email),
              },
            ]}
          />
        </div>

        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Type it again"
          error={errors.confirmPassword?.message}
          {...form.register("confirmPassword")}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Save password and sign in
        </SubmitButton>
      </form>

      <p className="text-muted-foreground">
        Saving signs this account out everywhere else.
      </p>
    </AuthCard>
  );
}
