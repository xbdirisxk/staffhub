"use client";

import { ChevronRight, PanelLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { BranchSwitcher } from "@/features/branches/components/branch-switcher";
import { cn } from "@/lib/utils";

import { useShell } from "./app-shell";

export type Crumb = {
  label: string;
  // Where the crumb leads. The last crumb is the current page and has none.
  href?: string;
};

type TopBarProps = {
  crumbs: Crumb[];
  // The page's buttons, such as "Invite user". They sit on the right.
  children?: ReactNode;
};

// The bar at the top of every signed-in page: the button that shows and
// hides the menu, where you are, the page's buttons and the branch switcher.
// Each page renders its own, because the crumbs and buttons differ.
export function TopBar({ crumbs, children }: TopBarProps) {
  const { isSidebarHidden, toggleSidebar } = useShell();

  return (
    <header className="sticky top-0 z-20 flex min-h-15 flex-wrap items-center gap-2.5 border-b border-line-soft bg-background px-4 py-2.5 sm:px-6">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Show or hide the menu"
        title="Show or hide the menu"
        className="flex size-9 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-secondary hover:text-foreground"
      >
        <PanelLeft aria-hidden strokeWidth={1.8} className="size-[1.2rem]" />
      </button>

      {/* The logo, for when the menu and its logo are out of sight. */}
      <Link
        href="/"
        aria-label="Home"
        className={cn("flex items-center", !isSidebarHidden && "lg:hidden")}
      >
        <BrandMark className="size-8" />
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 flex-wrap items-center gap-2 font-medium"
      >
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <span key={crumb.label} className="flex items-center gap-2">
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="font-normal text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
              {isLast ? null : (
                <ChevronRight
                  aria-hidden
                  className="size-4 text-muted-foreground/50"
                />
              )}
            </span>
          );
        })}
      </nav>

      <div className="ml-auto flex flex-wrap items-center gap-2.5">
        {children}
        <BranchSwitcher />
      </div>
    </header>
  );
}
