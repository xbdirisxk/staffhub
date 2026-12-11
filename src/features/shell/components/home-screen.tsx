"use client";

import { useSignedInUser } from "@/features/auth/hooks";
import { ROLE_NAMES } from "@/features/users/roles";

import { PageContent, PageHead } from "./page-content";
import { PageMessage } from "./page-message";
import { TopBar } from "./top-bar";

// The page people land on after signing in. It is a placeholder until the
// dashboard is built: it says who is signed in, with which role and branches.
export function HomeScreen() {
  const user = useSignedInUser();

  // Three states: still loading, failed, or loaded.
  let greeting = "";
  let detail = "";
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
    <>
      <TopBar crumbs={[{ label: "Home" }]} />

      <PageContent>
        {user.isPending ? (
          <PageMessage title="Loading your account…" loading />
        ) : null}

        {user.isError ? (
          <PageMessage title="Your account could not be loaded">
            Check your connection, then reload the page.
          </PageMessage>
        ) : null}

        {user.data ? (
          <>
            <PageHead title="Primeway StaffHub" sub={greeting} />
            <p className="text-muted-foreground">{detail}</p>
            <p className="text-muted-foreground">
              The dashboard and the staff records are not built yet.
            </p>
          </>
        ) : null}
      </PageContent>
    </>
  );
}
