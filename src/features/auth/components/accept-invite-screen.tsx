"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { FormAlert } from "@/components/form/form-alert";
import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { TextField } from "@/components/form/text-field";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/constants";
import { useSaveFirstPassword } from "@/features/auth/hooks";
import {
  containsNameOrEmail,
  newPasswordSchema,
  type NewPasswordInput,
} from "@/features/auth/schema";

import { AuthCard } from "./auth-card";
import { PasswordRules } from "./password-rules";
import { SetupSteps } from "./setup-steps";

type AcceptInviteScreenProps = {
  // The invited person's name. Empty when no name was stored with the invitation.
  name: string;
  email: string;
};

// First step for a newly invited person: choose a password.
// The role and branches are added to this screen with user management, which is where
// an invitation first carries them.
export function AcceptInviteScreen({ name, email }: AcceptInviteScreenProps) {
  const router = useRouter();
  const savePassword = useSaveFirstPassword();
  const [formError, setFormError] = useState("");
  const form = useForm<NewPasswordInput>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const errors = form.formState.errors;
  const password = useWatch({ control: form.control, name: "password" });

  let title = "Welcome";
  if (name) {
    const firstName = name.split(" ")[0];
    title = `Welcome, ${firstName}`;
  }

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
      wide
      top={<SetupSteps currentStep={0} />}
      title={title}
      lead="You have been invited to Primeway StaffHub. Create a password to finish setting up."
    >
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="grid gap-5 sm:grid-cols-2">
          {name ? <TextField label="Your name" value={name} readOnly /> : null}
          <TextField label="Work email" type="email" value={email} readOnly />
        </div>

        <div>
          <PasswordField
            label="Create password"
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
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Type it again"
          error={errors.confirmPassword?.message}
          {...form.register("confirmPassword")}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Continue to two-step verification
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
