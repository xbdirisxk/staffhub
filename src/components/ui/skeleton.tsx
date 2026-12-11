import { cn } from "@/lib/utils";

type SkeletonProps = {
  // The size and the shape, such as "h-4 w-40" or "size-7 rounded-full".
  className?: string;
};

// A soft grey placeholder in the shape of something that is still loading,
// with a light that moves across it. It is hidden from screen readers: the
// page says "Loading" once, in words.
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-shimmer rounded-md bg-[linear-gradient(90deg,var(--surface-3)_0%,var(--muted)_50%,var(--surface-3)_100%)] bg-[length:200%_100%] motion-reduce:animate-none",
        className,
      )}
    />
  );
}
