"use client";

import type { ReactNode } from "react";

import { useSignedInUser } from "@/features/auth/hooks";
import { useActingPerson } from "@/features/users/hooks";
import { can, canManageSomeUsers, type Person } from "@/lib/permissions";

import { PageContent } from "./page-content";
import { PageMessage } from "./page-message";
import { TopBar } from "./top-bar";

// What a page needs its visitor to be allowed to do.
//   "manage-users":    the users pages (Admins and Branch Managers)
//   "manage-branches": the branches page (Admins)
export type PageNeed = "manage-users" | "manage-branches";

function meetsNeed(person: Person, need: PageNeed): boolean {
  if (need === "manage-users") {
    return canManageSomeUsers(person);
  }
  return can(person, "branch.create");
}

const whoItIsFor: Record<PageNeed, string> = {
  "manage-users": "It is for Admins and Branch Managers only.",
  "manage-branches": "It is for Admins only.",
};

type PermissionGateProps = {
  need: PageNeed;
  // The page's name, for the top bar while the page itself is not shown.
  pageName: string;
  children: ReactNode;
};

// Shows a page only to the people it is for. Everyone else gets a short
// message instead.
//
// This is for a tidy screen, not for safety. The server refuses the page's
// data to anyone who may not have it, whatever the browser shows.
export function PermissionGate({
  need,
  pageName,
  children,
}: PermissionGateProps) {
  const user = useSignedInUser();
  const me = useActingPerson();

  if (me && meetsNeed(me, need)) {
    return children;
  }

  let title = "Loading…";
  let detail = "";

  if (user.isError) {
    title = "This page could not be loaded";
    detail = "Check your connection, then reload the page.";
  } else if (user.data && !me) {
    title = "Your account is not active";
    detail = "Ask an Admin to check your account.";
  } else if (user.data) {
    title = "You cannot open this page";
    detail = whoItIsFor[need];
  }

  return (
    <>
      <TopBar crumbs={[{ label: pageName }]} />
      <PageContent>
        <PageMessage title={title} loading={detail === ""}>
          {detail}
        </PageMessage>
      </PageContent>
    </>
  );
}
