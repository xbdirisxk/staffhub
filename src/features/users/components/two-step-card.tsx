"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, KeyValue } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

import { formatDay } from "../format";
import { useResetTwoStep } from "../hooks";
import type { UserSummary } from "../schema";
import { TwoStepPill } from "./user-pills";

type TwoStepCardProps = {
  user: UserSummary;
  // False when the signed-in person may only look.
  canManage: boolean;
};

// The "Two-step verification" card on a user's page, with the button that
// removes their authenticator app.
export function TwoStepCard({ user, canManage }: TwoStepCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const resetTwoStep = useResetTwoStep();

  async function onConfirm() {
    const result = await resetTwoStep.mutateAsync({ userId: user.id });
    setIsConfirming(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Two-step reset");
  }

  let firstSetUp = "Not yet";
  if (user.setupCompletedAt) {
    firstSetUp = formatDay(user.setupCompletedAt);
  }

  return (
    <Card>
      <CardHeader title="Two-step verification" />
      <KeyValue label="Method">
        Authenticator app <TwoStepPill user={user} />
      </KeyValue>
      <KeyValue label="First set up">{firstSetUp}</KeyValue>

      {/* There is nothing to reset until an app has been set up. */}
      {canManage && user.hasTwoStep ? (
        <div className="px-4.5 pt-3 pb-4.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsConfirming(true)}
          >
            Reset two-step
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Reset two-step for ${user.name}?`}
        confirmLabel="Reset two-step"
        pending={resetTwoStep.isPending}
        onConfirm={onConfirm}
      >
        Their authenticator app stops working for Primeway StaffHub. They set it
        up again the next time they sign in.
      </ConfirmDialog>
    </Card>
  );
}
