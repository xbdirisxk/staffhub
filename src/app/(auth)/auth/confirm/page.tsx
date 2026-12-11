import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCardLoading } from "@/features/auth/components/auth-card-loading";
import { ConfirmLinkScreen } from "@/features/auth/components/confirm-link-screen";

export const metadata: Metadata = { title: "Continue" };

// Where the links in the invitation and reset emails lead:
// /auth/confirm?token_hash=...&type=invite
export default function ConfirmLinkPage() {
  return (
    // Reading the address needs a Suspense boundary in Next.js.
    <Suspense fallback={<AuthCardLoading />}>
      <ConfirmLinkScreen />
    </Suspense>
  );
}
