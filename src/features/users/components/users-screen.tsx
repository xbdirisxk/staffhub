"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { DataTable, Td, Th } from "@/components/ui/data-table";
import {
  PageContent,
  PageHead,
} from "@/features/shell/components/page-content";
import { PageMessage } from "@/features/shell/components/page-message";
import { TopBar } from "@/features/shell/components/top-bar";
import { cn } from "@/lib/utils";

import { can, type Person } from "@/lib/permissions";

import { formatLastActive } from "../format";
import { toPerson, useActingPerson, useUsers } from "../hooks";
import type { UserStatus, UserSummary } from "../schema";
import { InviteUserSheet } from "./invite-user-sheet";
import { ResendInviteButton } from "./resend-invite-button";
import {
  avatarToneFor,
  branchNamesOf,
  RolePill,
  StatusPill,
  TwoStepPill,
} from "./user-pills";

// Counts the users with one status, for the line under the title.
function countWithStatus(users: UserSummary[], status: UserStatus): number {
  return users.filter((user) => user.status === status).length;
}

// Whether the signed-in person may change this user.
function canManage(me: Person, user: UserSummary): boolean {
  const target = toPerson(user);
  if (!target) {
    return false;
  }
  return can(me, "user.manage", { target });
}

// Everyone the signed-in person may see, with their role, branches and
// status. An Admin sees every user. A Branch Manager sees the people in the
// branches they manage.
export function UsersScreen() {
  const me = useActingPerson();
  const users = useUsers();

  let summary = "";
  if (users.data) {
    const all = users.data;
    summary = `${all.length} users · ${countWithStatus(all, "ACTIVE")} active · ${countWithStatus(all, "INVITED")} invited · ${countWithStatus(all, "DEACTIVATED")} deactivated`;
  }

  return (
    <>
      <TopBar crumbs={[{ label: "Users" }]}>
        {me ? <InviteUserSheet me={me} /> : null}
      </TopBar>

      <PageContent>
        <PageHead title="Users" sub={summary} />

        {users.isPending ? (
          <PageMessage title="Loading the users…" loading />
        ) : null}

        {users.isError ? (
          <PageMessage title="The users could not be loaded">
            Check your connection, then try again.
            <Button
              type="button"
              variant="outline"
              onClick={() => users.refetch()}
            >
              Try again
            </Button>
          </PageMessage>
        ) : null}

        {users.data && me ? <UsersTable users={users.data} me={me} /> : null}
      </PageContent>
    </>
  );
}

type UsersTableProps = {
  users: UserSummary[];
  me: Person;
};

function UsersTable({ users, me }: UsersTableProps) {
  // The time this table was first shown, for "Today" and "Yesterday".
  const [now] = useState(() => new Date());

  return (
    <Card className="overflow-hidden">
      <DataTable minWidthClass="min-w-[58rem]">
        <thead>
          <tr>
            <Th>User</Th>
            <Th>Role</Th>
            <Th>Branches</Th>
            <Th>Two-step</Th>
            <Th>Last active</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isDeactivated = user.status === "DEACTIVATED";
            const isInvited = user.status === "INVITED";
            const isMe = user.id === me.id;

            return (
              <tr
                key={user.id}
                // An invitation that is still waiting stands out.
                className={cn(isInvited && "[&_td]:bg-amber-50/60")}
              >
                <Td>
                  <Link
                    href={`/users/${user.id}`}
                    className={cn(
                      "flex items-center gap-2.5 font-medium",
                      isDeactivated && "opacity-60",
                    )}
                  >
                    <Avatar name={user.name} tone={avatarToneFor(user)} />
                    <span>
                      <span className="block">
                        {user.name}
                        {isMe ? (
                          <span className="ml-1.5 font-normal text-muted-foreground">
                            (you)
                          </span>
                        ) : null}
                      </span>
                      <small className="block text-small font-normal text-muted-foreground">
                        {user.email}
                      </small>
                    </span>
                  </Link>
                </Td>
                <Td>
                  <RolePill user={user} />
                </Td>
                <Td className={cn(isDeactivated && "text-muted-foreground")}>
                  {branchNamesOf(user)}
                </Td>
                <Td>
                  <TwoStepPill user={user} />
                </Td>
                <Td
                  className={cn(
                    (isDeactivated || !user.lastSignInAt) &&
                      "text-muted-foreground",
                  )}
                >
                  {formatLastActive(user.lastSignInAt, now)}
                </Td>
                <Td>
                  <StatusPill user={user} />
                  {isInvited && canManage(me, user) ? (
                    <ResendInviteButton user={user} />
                  ) : null}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <CardFooter>
        Only invited people can sign in. Deactivated users keep their name on
        everything they touched.
      </CardFooter>
    </Card>
  );
}
