import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthCardLoading } from "@/features/auth/components/auth-card-loading";
import { TwoStepSetupScreen } from "@/features/auth/components/two-step-setup-screen";
import { getAuthenticatorState, getSignedInUser } from "@/features/auth/data";

export const metadata: Metadata = { title: "Turn on two-step verification" };

export default function TwoStepSetupPage() {
  return (
    // Reading the session needs a Suspense boundary in Next.js.
    <Suspense fallback={<AuthCardLoading />}>
      <TwoStepSetupForSignedInUser />
    </Suspense>
  );
}

async function TwoStepSetupForSignedInUser() {
  // Nobody signed in: show the loading card and do not redirect. Finishing
  // the setup signs the person out, and the screen then moves to sign in. See
  // the note in src/app/(auth)/sign-in/two-step/page.tsx.
  const user = await getSignedInUser();
  if (!user) {
    return <AuthCardLoading />;
  }

  const authenticator = await getAuthenticatorState();
  if (authenticator === "signed-out") {
    redirect("/sign-in");
  }
  // Already set up: go and enter a code instead.
  if (authenticator === "set-up") {
    redirect("/sign-in/two-step");
  }

  return <TwoStepSetupScreen />;
}
