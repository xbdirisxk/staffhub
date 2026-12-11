import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthCardLoading } from "@/features/auth/components/auth-card-loading";
import { ResetPasswordScreen } from "@/features/auth/components/reset-password-screen";
import { getSignedInUser } from "@/features/auth/data";
import { canSetNewPassword } from "@/features/auth/link-age";

export const metadata: Metadata = { title: "Set a new password" };

export default function ResetPasswordPage() {
  return (
    // Reading the session needs a Suspense boundary in Next.js.
    <Suspense fallback={<AuthCardLoading />}>
      <ResetPasswordForSignedInUser />
    </Suspense>
  );
}

async function ResetPasswordForSignedInUser() {
  // Nobody signed in: show the loading card and do not redirect. Saving the
  // new password signs the person out, and the screen then moves to sign in.
  // See the note in src/app/(auth)/sign-in/two-step/page.tsx.
  const user = await getSignedInUser();
  if (!user) {
    return <AuthCardLoading />;
  }

  // Only a person who opened an emailed link a short time ago may be here.
  if (!canSetNewPassword(user.emailLinkOpenedAt, new Date())) {
    redirect("/reset-password/expired");
  }

  return <ResetPasswordScreen email={user.email} name={user.name} />;
}
