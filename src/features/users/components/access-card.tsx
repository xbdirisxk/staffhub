"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

import { useDeactivateUser, useReactivateUser } from "../hooks";
import type { UserSummary } from "../schema";

type AccessCardProps = {
  // A user the signed-in person may manage.
  user: UserSummary;
};

// The "Access" card on a user's page: switch the account off, or back on.
export function AccessCard({ user }: AccessCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const deactivateUser = useDeactivateUser();
  const reactivateUser = useReactivateUser();

  const isDeactivated = user.status === "DEACTIVATED";

  async function onDeactivate() {
    const result = await deactivateUser.mutateAsync({ userId: user.id });
    setIsConfirming(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Account deactivated");
  }

  async function onReactivate() {
    const result = await reactivateUser.mutateAsync({ userId: user.id });
    setIsConfirming(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Account reactivated");
  }

  if (isDeactivated) {
    return (
      <Card>
        <CardHeader title="Access" />
        <CardBody className="items-start gap-3">
          <p className="text-small text-muted-foreground">
            This account is switched off. Reactivating lets the person sign in
            again, with the same role and branches.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsConfirming(true)}
          >
            Reactivate account
          </Button>
        </CardBody>

        <ConfirmDialog
          open={isConfirming}
          onOpenChange={setIsConfirming}
          title={`Reactivate ${user.name}?`}
          confirmLabel="Reactivate"
          pending={reactivateUser.isPending}
          onConfirm={onReactivate}
        >
          They can sign in again straight away. The change is logged with your
          name.
        </ConfirmDialog>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Access" />
      <CardBody className="items-start gap-3">
        <p className="text-small text-muted-foreground">
          Deactivating blocks sign-in and cuts off all data at once. A session
          that is still open ends within five minutes. Nothing is deleted.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsConfirming(true)}
          className="border-destructive-line text-destructive hover:bg-destructive-soft hover:text-destructive"
        >
          Deactivate account
        </Button>
      </CardBody>

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Deactivate ${user.name}?`}
        confirmLabel="Deactivate"
        danger
        pending={deactivateUser.isPending}
        onConfirm={onDeactivate}
      >
        They can no longer sign in or reach any data. Nothing is deleted and
        their name stays on the audit log.
      </ConfirmDialog>
    </Card>
  );
}
