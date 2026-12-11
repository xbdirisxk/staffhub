import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AcceptInviteScreen } from "@/features/auth/components/accept-invite-screen";
import { AuthCardLoading } from "@/features/auth/components/auth-card-loading";
import { getAuthenticatorState, getSignedInUser } from "@/features/auth/data";

export const metadata: Metadata = { title: "Accept your invitation" };

export default function AcceptInvitePage() {
  return (
    // Reading the session needs a Suspense boundary in Next.js.
    <Suspense fallback={<AuthCardLoading />}>
      <AcceptInviteForSignedInUser />
    </Suspense>
  );
}

async function AcceptInviteForSignedInUser() {
  // The invitation link signs the person in at the "password-only" level.
  // Nobody signed in: show the loading card and do not redirect. See the note
  // in src/app/(auth)/sign-in/two-step/page.tsx.
  const user = await getSignedInUser();
  if (!user) {
    return <AuthCardLoading />;
  }

  const authenticator = await getAuthenticatorState();
  if (authenticator === "signed-out") {
    redirect("/sign-in");
  }
  // An account with an authenticator app is already set up.
  if (authenticator === "set-up") {
    redirect("/sign-in/two-step");
  }

  return <AcceptInviteScreen name={user.name} email={user.email} />;
}
