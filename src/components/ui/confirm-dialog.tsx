"use client";

import { LoaderCircle, ShieldCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  // One or two sentences that say what will happen.
  children: ReactNode;
  confirmLabel: string;
  // For actions that take something away, such as deactivating an account.
  danger?: boolean;
  // True while the action is being sent. The buttons cannot be pressed twice.
  pending?: boolean;
  onConfirm: () => void;
};

// Asks "are you sure?" before an action that matters, as in the prototype.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel,
  danger,
  pending,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-4.5 sm:max-w-md">
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-xl",
            danger
              ? "bg-destructive-soft text-destructive"
              : "bg-brand-soft text-primary",
          )}
        >
          {danger ? (
            <TriangleAlert className="size-6" aria-hidden />
          ) : (
            <ShieldCheck className="size-6" aria-hidden />
          )}
        </span>

        <div className="flex flex-col gap-1.5">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription className="text-sm text-ink-soft">
            {children}
          </DialogDescription>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className={cn(
              danger &&
                "bg-destructive text-white hover:bg-destructive hover:brightness-90",
            )}
          >
            {pending ? (
              <LoaderCircle className="animate-spin" aria-hidden />
            ) : null}
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
