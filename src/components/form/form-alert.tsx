import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FormAlertProps = {
  tone: "error" | "success" | "info";
  children: ReactNode;
};

const toneClasses = {
  error: "border-destructive-line bg-destructive-soft text-destructive-ink",
  success: "border-success-line bg-success-soft text-success-ink",
  info: "border-brand-line bg-brand-soft text-foreground",
};

// A message about the whole form, shown above its fields.
// Errors are announced to screen readers straight away.
export function FormAlert({ tone, children }: FormAlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-3.5 py-3 leading-normal",
        toneClasses[tone],
      )}
    >
      {children}
    </div>
  );
}
