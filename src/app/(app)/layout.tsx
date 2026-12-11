import { Suspense, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { IdleSignOut } from "@/features/auth/components/idle-sign-out";
import { AppShell } from "@/features/shell/components/app-shell";

type AppLayoutProps = {
  children: ReactNode;
};

// The frame around every signed-in page: the side menu, the page, the idle
// timer and the place where save messages appear.
//
// The layout itself does not read the session. The proxy has already turned
// signed-out visitors away, and each page that shows data checks the user.
export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <AppShell>{children}</AppShell>

      {/* It loads data in the browser, which needs a Suspense boundary. */}
      <Suspense fallback={null}>
        <IdleSignOut />
      </Suspense>

      <Toaster />
    </>
  );
}
