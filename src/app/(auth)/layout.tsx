import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { IDLE_SIGN_OUT_MINUTES } from "@/features/auth/constants";
import { cn } from "@/lib/utils";

type AuthLayoutProps = {
  children: ReactNode;
};

const footerLinkClasses = "transition-colors hover:text-foreground";

// The frame around every sign-in screen, as in the prototype: the StaffHub
// name and the invite button at the top, the card in the middle, and three
// plain facts about security at the bottom.
export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <header className="flex h-16 items-center gap-3 border-b border-line-soft bg-background px-4 sm:px-8">
        <Link
          href="/sign-in"
          className="flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em]"
        >
          <BrandMark />
          Primeway StaffHub
        </Link>

        {/* An invitation is accepted from the link in its email. This button
            leads to the page that says so. */}
        <Link
          href="/accept-invite/expired"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "ml-auto",
          )}
        >
          Accept an invite
        </Link>
        {/* A label only. There is one language. */}
        <span className="rounded-full border bg-background px-3 py-1.5 leading-none font-medium text-ink-soft">
          EN · UK
        </span>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 pt-8 pb-11 sm:pt-16">
        {children}
      </main>

      <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pt-4 pb-6 text-muted-foreground sm:px-8">
        <span>Hosted in the UK</span>
        <span>Encrypted at rest</span>
        <span>Signs you out after {IDLE_SIGN_OUT_MINUTES / 60} hours idle</span>
        {/* These two pages do not exist yet. The links match the prototype. */}
        <Link href="/sign-in" className={`${footerLinkClasses} sm:ml-auto`}>
          Privacy
        </Link>
        <Link href="/sign-in" className={footerLinkClasses}>
          Help
        </Link>
      </footer>
    </div>
  );
}
