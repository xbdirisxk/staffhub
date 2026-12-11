"use client";

import {
  createContext,
  Suspense,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

import { Sidebar } from "./sidebar";

// The frame around every signed-in page: the side menu on the left and the
// page on the right.
//
// On a wide screen the menu sits beside the page and can be hidden.
// On a narrow screen it is hidden and slides in over the page.

type ShellContextValue = {
  // True when the menu has been hidden on a wide screen.
  isSidebarHidden: boolean;
  toggleSidebar: () => void;
};

const ShellContext = createContext<ShellContextValue | null>(null);

// For the top bar, which holds the button that shows and hides the menu.
export function useShell(): ShellContextValue {
  const shell = useContext(ShellContext);
  if (!shell) {
    throw new Error("useShell must be used inside <AppShell>");
  }
  return shell;
}

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [isOpenOnNarrowScreen, setIsOpenOnNarrowScreen] = useState(false);

  function toggleSidebar() {
    // The same width at which Tailwind's `lg:` classes switch on.
    const isWideScreen = window.matchMedia("(min-width: 64rem)").matches;

    if (isWideScreen) {
      setIsSidebarHidden(!isSidebarHidden);
    } else {
      setIsOpenOnNarrowScreen(true);
    }
  }

  return (
    <ShellContext value={{ isSidebarHidden, toggleSidebar }}>
      <div className="flex min-h-screen">
        {isSidebarHidden ? null : (
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line-soft bg-muted lg:block">
            {/* The menu reads the page's address to mark the current link.
                On a page whose address is only known when it is visited,
                such as one user's page, Next.js needs a Suspense boundary
                around it. The empty column holds its place meanwhile. */}
            <Suspense fallback={null}>
              <Sidebar />
            </Suspense>
          </aside>
        )}

        <Sheet
          open={isOpenOnNarrowScreen}
          onOpenChange={setIsOpenOnNarrowScreen}
        >
          <SheetContent
            side="left"
            showCloseButton={false}
            className="gap-0 bg-muted p-0 data-[side=left]:w-64"
          >
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Suspense fallback={null}>
              <Sidebar onNavigate={() => setIsOpenOnNarrowScreen(false)} />
            </Suspense>
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </ShellContext>
  );
}
