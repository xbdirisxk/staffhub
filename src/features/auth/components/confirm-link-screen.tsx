"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { FormAlert } from "@/components/form/form-alert";
import { Button } from "@/components/ui/button";
import { useConfirmEmailLink } from "@/features/auth/hooks";
import { emailLinkSchema } from "@/features/auth/schema";

import { AuthCard } from "./auth-card";
import { LinkExpired } from "./link-expired";

// Where an emailed invitation or reset link lands.
//
// The link is only used when the person presses "Continue". Email scanners
// open links before people do, and a link that was used on opening would
// already be spent when the person arrived.
export function ConfirmLinkScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmLink = useConfirmEmailLink();
  const [formError, setFormError] = useState("");

  // The link looks like /auth/confirm?token_hash=...&type=invite
  const linkType = searchParams.get("type");
  const link = emailLinkSchema.safeParse({
    tokenHash: searchParams.get("token_hash"),
    type: linkType,
  });

  if (!link.success) {
    if (linkType === "recovery") {
      return <LinkExpired kind="reset" />;
    }
    return <LinkExpired kind="invite" />;
  }

  const linkDetails = link.data;

  async function onContinue() {
    setFormError("");
    const result = await confirmLink.mutateAsync(linkDetails);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    router.push(result.data.next);
  }

  let title = "Welcome to Primeway StaffHub";
  let lead = "Press Continue to set up your account.";
  if (linkDetails.type === "recovery") {
    title = "Reset your password";
    lead = "Press Continue to choose a new password.";
  }

  return (
    <AuthCard title={title} lead={lead}>
      {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={confirmLink.isPending}
        onClick={onContinue}
      >
        {confirmLink.isPending ? "One moment" : "Continue"}
      </Button>

      <p className="text-muted-foreground">This link works once.</p>
    </AuthCard>
  );
}
