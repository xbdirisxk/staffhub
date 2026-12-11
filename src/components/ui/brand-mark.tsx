import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

// The small blue square with an "S" that stands in for a StaffHub logo.
// It is drawn with text, so no image file is needed. It is decoration: the
// product name is always written beside it.
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground",
        className,
      )}
    >
      S
    </span>
  );
}
