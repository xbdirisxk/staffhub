"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";

import { useResendInvite } from "../hooks";
import type { UserSummary } from "../schema";

type ResendInviteButtonProps = {
  // The invited person.
  user: UserSummary;
};

// The "Resend" link beside an invitation that has not been accepted.
export function ResendInviteButton({ user }: ResendInviteButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const resendInvite = useResendInvite();

  async function onConfirm() {
    const result = await resendInvite.mutateAsync({ userId: user.id });
    setIsConfirming(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(`Invite resent to ${user.email}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsConfirming(true)}
        className="ml-1.5 font-semibold text-primary transition-colors hover:text-primary-hover"
      >
        Resend
      </button>

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Resend the invite to ${user.name}?`}
        confirmLabel="Resend invite"
        pending={resendInvite.isPending}
        onConfirm={onConfirm}
      >
        A fresh link is emailed and the old one stops working.
      </ConfirmDialog>
    </>
  );
}
