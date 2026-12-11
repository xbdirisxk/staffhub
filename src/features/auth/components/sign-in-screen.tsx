"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { FormAlert } from "@/components/form/form-alert";
import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { TextField } from "@/components/form/text-field";
import { TextLink } from "@/components/ui/text-link";
import { useSignIn } from "@/features/auth/hooks";
import { signInSchema, type SignInInput } from "@/features/auth/schema";

import { AuthCard } from "./auth-card";
import { BrandPanel } from "./brand-panel";
import { SignInNotice } from "./sign-in-notice";

export function SignInScreen() {
  const router = useRouter();
  const signIn = useSignIn();
  const [formError, setFormError] = useState("");
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const errors = form.formState.errors;

  async function onSubmit(values: SignInInput) {
    setFormError("");
    const result = await signIn.mutateAsync(values);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    router.push(result.data.next);
  }

  return (
    <AuthCard
      title="Start with sign in"
      lead="Staff accounts only."
      aside={<BrandPanel />}
    >
      {/* Reading the address needs a Suspense boundary in Next.js. */}
      <Suspense fallback={null}>
        <SignInNotice />
      </Suspense>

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
          error={errors.email?.message}
          {...form.register("email")}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register("password")}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Continue
        </SubmitButton>

        <div className="flex flex-wrap justify-between gap-3">
          <TextLink href="/forgot-password">Forgot password?</TextLink>
          <span className="text-muted-foreground">
            Next: a code from your authenticator app
          </span>
        </div>
      </form>

      <p className="text-muted-foreground">
        There is no public sign-up. Ask your Branch Manager or an Admin for an
        invite.
      </p>
    </AuthCard>
  );
}
