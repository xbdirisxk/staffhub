"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { BranchSummary, Role } from "@/features/users/roles";
import { callAction } from "@/lib/actions/call-action";

import { confirmEmailLink } from "./actions/confirm-email-link";
import { finishTwoStepSetup } from "./actions/finish-two-step-setup";
import { requestPasswordReset } from "./actions/request-password-reset";
import { saveFirstPassword } from "./actions/save-first-password";
import { saveNewPassword } from "./actions/save-new-password";
import { signIn } from "./actions/sign-in";
import { signOut } from "./actions/sign-out";
import { startTwoStepSetup } from "./actions/start-two-step-setup";
import { verifyTwoStepCode } from "./actions/verify-two-step-code";
import type {
  CodeInput,
  EmailLinkInput,
  ForgotPasswordInput,
  NewPasswordInput,
  SignInInput,
  TwoStepSetupInput,
} from "./schema";

// The hooks the sign-in screens use to talk to the server.
// Each write is a useMutation that calls one Server Action. A mutation here
// always gives back the action's result: { ok: true, data } or
// { ok: false, error, fieldErrors }.

export function useSignIn() {
  return useMutation({
    mutationFn: (values: SignInInput) => callAction(signIn, values),
  });
}

export function useVerifyTwoStepCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: CodeInput) => callAction(verifyTwoStepCode, values),
    onSuccess: (result) => {
      // A person has just signed in. Forget anything this browser tab still
      // holds from whoever used it before.
      if (result.ok) {
        queryClient.clear();
      }
    },
  });
}

export function useStartTwoStepSetup() {
  return useMutation({
    mutationFn: () => callAction(startTwoStepSetup, {}),
  });
}

export function useFinishTwoStepSetup() {
  return useMutation({
    mutationFn: (values: TwoStepSetupInput) =>
      callAction(finishTwoStepSetup, values),
  });
}

export function useConfirmEmailLink() {
  return useMutation({
    mutationFn: (values: EmailLinkInput) =>
      callAction(confirmEmailLink, values),
  });
}

export function useSaveFirstPassword() {
  return useMutation({
    mutationFn: (values: NewPasswordInput) =>
      callAction(saveFirstPassword, values),
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (values: ForgotPasswordInput) =>
      callAction(requestPasswordReset, values),
  });
}

export function useSaveNewPassword() {
  return useMutation({
    mutationFn: (values: NewPasswordInput) =>
      callAction(saveNewPassword, values),
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => callAction(signOut, {}),
    onSuccess: (result) => {
      // Forget everything loaded for this person, so the next person to use
      // this browser never sees it.
      if (result.ok) {
        queryClient.clear();
      }
    },
  });
}

// The one read: who is signed in. It calls the Route Handler at /api/auth/me.

export type SignedInUserSummary = {
  id: string;
  name: string;
  email: string;
  // Null for a person with no active account in StaffHub.
  role: Role | null;
  // The branches the person is assigned to. Empty for an Admin, who works
  // across every branch.
  branches: BranchSummary[];
};

async function fetchSignedInUser(): Promise<SignedInUserSummary> {
  const response = await fetch("/api/auth/me");
  if (!response.ok) {
    throw new Error("Could not load the signed-in user");
  }
  return response.json();
}

export function useSignedInUser() {
  return useQuery({
    queryKey: ["auth", "signed-in-user"],
    queryFn: fetchSignedInUser,
  });
}
