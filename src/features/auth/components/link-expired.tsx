import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  INVITE_LINK_HOURS,
  RESET_LINK_MINUTES,
} from "@/features/auth/constants";
import { cn } from "@/lib/utils";

import { AuthCard } from "./auth-card";

type LinkExpiredProps = {
  kind: "reset" | "invite";
};

// Shown when someone opens a reset or invitation link that is too old or has
// already been used. It says what happened and what to do next.
//
// The invitation version is also where the "Accept an invite" button in the
// header leads, so its words suit a person who has not opened a link at all.
export function LinkExpired({ kind }: LinkExpiredProps) {
  if (kind === "invite") {
    return (
      <AuthCard
        title="Use the link in your invitation email"
        lead={`An invitation link works once and stops working after ${INVITE_LINK_HOURS} hours.`}
      >
        <p>
          If your link no longer works, ask your administrator to send you a new
          invitation.
        </p>
        <Link
          href="/sign-in"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "w-full",
          )}
        >
          Go to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="This reset link has expired"
      lead={`A reset link works once and stops working after ${RESET_LINK_MINUTES} minutes.`}
    >
      <Link
        href="/forgot-password"
        className={cn(buttonVariants({ size: "lg" }), "w-full")}
      >
        Email me a new link
      </Link>
    </AuthCard>
  );
}
