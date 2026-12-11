import { cn } from "@/lib/utils";

import { initialsOf } from "./initials";

export type AvatarTone = "blue" | "teal" | "amber" | "red" | "purple" | "gray";

const toneClasses: Record<AvatarTone, string> = {
  blue: "bg-blue-soft text-blue",
  teal: "bg-teal-soft text-teal",
  amber: "bg-warning-soft text-warning",
  red: "bg-destructive-soft text-destructive",
  purple: "bg-note-soft text-note",
  gray: "bg-slate-soft text-slate",
};

const sizeClasses = {
  sm: "size-6.5 text-[0.75rem]",
  md: "size-8 text-[0.8rem]",
  lg: "size-11 rounded-xl text-sm",
  xl: "size-14 rounded-2xl text-lg",
};

type AvatarProps = {
  // The person's full name. Their initials are shown.
  name: string;
  tone?: AvatarTone;
  size?: keyof typeof sizeClasses;
  className?: string;
};

// A person's initials on a soft colour. The system stores no photos of staff.
export function Avatar({
  name,
  tone = "gray",
  size = "md",
  className,
}: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-[0.01em]",
        toneClasses[tone],
        sizeClasses[size],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
