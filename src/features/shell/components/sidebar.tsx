"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { useActingPerson } from "@/features/users/hooks";
import { cn } from "@/lib/utils";

import { isActiveNavItem, visibleNavGroups } from "../nav-items";
import { SidebarUser } from "./sidebar-user";

type SidebarProps = {
  // Called when a link is pressed, so the slide-in menu can close.
  onNavigate?: () => void;
};

// The side menu: the StaffHub name, the links in their groups, and the
// signed-in person at the bottom.
export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const me = useActingPerson();

  // The Admin links appear once the person's role has loaded.
  const navGroups = visibleNavGroups(me);

  return (
    <nav
      aria-label="Main"
      className="flex h-full flex-col gap-0.5 overflow-y-auto px-3.5 py-4"
    >
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-3 px-2 pt-1.5 pb-4.5 font-semibold"
      >
        <BrandMark className="size-8" />
        Primeway StaffHub
      </Link>

      {navGroups.map((group) => (
        <div key={group.label} className="flex flex-col gap-0.5">
          <div className="mt-3.5 mb-1.5 px-3 text-[0.8rem] font-medium tracking-[0.02em] text-muted-foreground">
            {group.label}
          </div>

          {group.items.map((item) => {
            const isActive = isActiveNavItem(item.href, pathname);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center gap-2.5 rounded-md px-2.5 text-ink-soft transition-[background-color,color,box-shadow] duration-150 hover:bg-surface-3 hover:text-foreground",
                  // The current page: a white tile with a blue bar on its left.
                  isActive &&
                    "bg-background font-medium text-foreground shadow-nav before:absolute before:top-2 before:bottom-2 before:-left-3.5 before:w-[0.2rem] before:rounded-r-sm before:bg-primary hover:bg-background",
                )}
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.8}
                  className={cn(
                    "size-[1.2rem] shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="mt-auto pt-4">
        {/* It loads data in the browser, which needs a Suspense boundary. */}
        <Suspense fallback={null}>
          <SidebarUser />
        </Suspense>
      </div>
    </nav>
  );
}
