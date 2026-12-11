import Link from "next/link";
import type { ReactNode } from "react";

type BackLinkProps = {
  href: string;
  children: ReactNode;
};

// The quiet link at the top of a card that goes one step back.
export function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="self-start font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
    </Link>
  );
}
