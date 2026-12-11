import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type PillTone =
  "info" | "ok" | "warn" | "bad" | "gray" | "teal" | "note";

const toneClasses: Record<PillTone, string> = {
  info: "bg-info-soft text-info",
  ok: "bg-success-soft text-success",
  warn: "bg-warning-soft text-warning",
  bad: "bg-destructive-soft text-destructive",
  gray: "bg-surface-3 text-ink-soft",
  teal: "bg-teal-soft text-teal",
  note: "bg-note-soft text-note",
};

type PillProps = {
  tone?: PillTone;
  className?: string;
  children: ReactNode;
};

// A small rounded label, such as a status or a role.
export function Pill({ tone = "gray", className, children }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-px align-middle text-[0.8rem] leading-normal font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
