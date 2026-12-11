import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

// A link inside a sentence, in the brand colour.
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "font-medium text-primary transition-colors hover:text-primary-hover",
        className,
      )}
      {...props}
    />
  );
}
