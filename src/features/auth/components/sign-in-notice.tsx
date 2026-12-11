"use client";

import { useSearchParams } from "next/navigation";

import { FormAlert } from "@/components/form/form-alert";
import { IDLE_SIGN_OUT_MINUTES } from "@/features/auth/constants";

// Explains why the person has landed on the sign-in screen.
// The reason arrives in the address, for example /sign-in?notice=idle.
export function SignInNotice() {
  const searchParams = useSearchParams();
  const notice = searchParams.get("notice");

  if (notice === "idle") {
    return (
      <FormAlert tone="info">
        You were signed out after {IDLE_SIGN_OUT_MINUTES} minutes without
        activity. Sign in to carry on.
      </FormAlert>
    );
  }

  if (notice === "password-saved") {
    return (
      <FormAlert tone="success">
        Password saved. Sign in with your new password.
      </FormAlert>
    );
  }

  if (notice === "setup-done") {
    return (
      <FormAlert tone="success">
        Two-step verification is on. Sign in to get started.
      </FormAlert>
    );
  }

  return null;
}
