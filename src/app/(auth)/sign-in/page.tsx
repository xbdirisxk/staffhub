import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
};

// A placeholder until the sign-in screen is built. The proxy sends every
// signed-out visitor here, so this address must exist. It shows nothing
// about staff.
export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-muted px-4 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        Primeway StaffHub
      </h1>
      <p className="text-muted-foreground">
        Staff recruitment and compliance for Primeway Care.
      </p>
      <p className="text-small text-muted-foreground">
        This system is being set up. Sign-in is not open yet.
      </p>
    </main>
  );
}
