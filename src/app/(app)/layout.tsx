import { Suspense, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { IdleSignOut } from "@/features/auth/components/idle-sign-out";

type AppLayoutProps = {
  children: ReactNode;
};

// The frame around every signed-in page: the page, the idle timer and the
// place where save messages appear. The side menu is added with the app
// shell.
//
// The layout itself does not read the session. The proxy has already turned
// signed-out visitors away, and each page that shows data checks the user.
export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      {children}

      {/* It loads data in the browser, which needs a Suspense boundary. */}
      <Suspense fallback={null}>
        <IdleSignOut />
      </Suspense>

      <Toaster />
    </>
  );
}
