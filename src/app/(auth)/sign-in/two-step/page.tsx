import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthCardLoading } from "@/features/auth/components/auth-card-loading";
import { TwoStepScreen } from "@/features/auth/components/two-step-screen";
import { getAuthenticatorState, getSignedInUser } from "@/features/auth/data";

export const metadata: Metadata = { title: "Two-step verification" };

export default function TwoStepPage() {
  return (
    // Reading the session needs a Suspense boundary in Next.js.
    <Suspense fallback={<AuthCardLoading />}>
      <TwoStepForSignedInUser />
    </Suspense>
  );
}

async function TwoStepForSignedInUser() {
  // Nobody signed in: show the loading card and do not redirect. The proxy
  // has already sent signed-out visitors to sign in, so this only happens for
  // a moment after signing out, just before the screen moves on. A redirect
  // here would fight with that move.
  const user = await getSignedInUser();
  if (!user) {
    return <AuthCardLoading />;
  }

  const authenticator = await getAuthenticatorState();
  if (authenticator === "signed-out") {
    redirect("/sign-in");
  }
  // Nothing to enter a code from yet: set the authenticator app up first.
  if (authenticator === "not-set-up") {
    redirect("/accept-invite/two-step");
  }

  return <TwoStepScreen email={user.email} />;
}
