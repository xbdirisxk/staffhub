"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useSignedInUser, useSignOut } from "@/features/auth/hooks";
import { ROLE_NAMES } from "@/features/users/roles";

// The page people land on after signing in. It is a placeholder until the
// dashboard is built: it says who is signed in, with which role and branches,
// and lets them sign out.
export function HomeScreen() {
  const router = useRouter();
  const user = useSignedInUser();
  const signOut = useSignOut();

  async function onSignOut() {
    const result = await signOut.mutateAsync();

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    router.push(result.data.next);
  }

  // Three states: still loading, failed, or loaded.
  let greeting = "Loading…";
  let detail = "";
  if (user.isError) {
    greeting = "Could not load your account";
    detail = "Check your connection and reload the page.";
  }
  if (user.data) {
    greeting = `Signed in as ${user.data.name || user.data.email}`;

    if (!user.data.role) {
      detail =
        "Your account has no access to StaffHub yet. Ask an Admin to check it.";
    } else if (user.data.role === "ADMIN") {
      detail = `${ROLE_NAMES.ADMIN} · all branches`;
    } else if (user.data.branches.length === 0) {
      detail = `${ROLE_NAMES[user.data.role]} · no branch is open to you at the moment`;
    } else {
      const branchNames = user.data.branches.map((branch) => branch.name);
      detail = `${ROLE_NAMES[user.data.role]} · ${branchNames.join(", ")}`;
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-muted px-4 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        Primeway StaffHub
      </h1>
      <p>{greeting}</p>
      {detail ? <p className="text-muted-foreground">{detail}</p> : null}
      <Button
        variant="outline"
        className="mt-4"
        disabled={signOut.isPending}
        onClick={onSignOut}
      >
        {signOut.isPending ? "Signing out" : "Sign out"}
      </Button>
    </main>
  );
}
