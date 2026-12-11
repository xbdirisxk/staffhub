"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, KeyValue } from "@/components/ui/card";
import { useBranches } from "@/features/branches/hooks";
import type { Branch } from "@/features/branches/schema";
import { PageContent } from "@/features/shell/components/page-content";
import { PageMessage } from "@/features/shell/components/page-message";
import { TopBar } from "@/features/shell/components/top-bar";

import { can, type Person } from "@/lib/permissions";

import { formatDay, formatLastActive } from "../format";
import { toPerson, useActingPerson, useUsers } from "../hooks";
import type { UserSummary } from "../schema";
import { AccessCard } from "./access-card";
import { EDIT_USER_FORM_ID, EditUserCard } from "./edit-user-card";
import { TwoStepCard } from "./two-step-card";
import {
  avatarToneFor,
  branchNamesOf,
  RolePill,
  StatusPill,
} from "./user-pills";

type UserDetailScreenProps = {
  userId: string;
};

// One user's page. It waits for the users and the branches, then shows the
// user, or a message when they cannot be shown.
export function UserDetailScreen({ userId }: UserDetailScreenProps) {
  const me = useActingPerson();
  const users = useUsers();
  const branches = useBranches();

  let user: UserSummary | undefined;
  if (users.data) {
    user = users.data.find((oneUser) => oneUser.id === userId);
  }

  if (user && me && branches.data) {
    // The key gives each user a fresh page, with a fresh form.
    return (
      <UserDetail
        key={user.id}
        user={user}
        me={me}
        branches={branches.data.branches}
      />
    );
  }

  let title = "Loading the user…";
  let detail = "";
  if (users.isError || branches.isError) {
    title = "The user could not be loaded";
    detail = "Check your connection, then reload the page.";
  } else if (users.data && !user) {
    title = "This user was not found";
    detail = "They may be in a branch you cannot see.";
  }

  return (
    <>
      <TopBar
        crumbs={[{ label: "Users", href: "/users" }, { label: "User" }]}
      />
      <PageContent>
        <PageMessage title={title} loading={detail === ""}>
          {detail}
          <Link
            href="/users"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to users
          </Link>
        </PageMessage>
      </PageContent>
    </>
  );
}

type UserDetailProps = {
  user: UserSummary;
  // The signed-in Admin or Branch Manager.
  me: Person;
  branches: Branch[];
};

// The page itself: the user's account, two-step verification, activity and
// access. Only facts the system really holds are shown.
function UserDetail({ user, me, branches }: UserDetailProps) {
  // The time this page was first shown, for "Today" and "Yesterday".
  const [now] = useState(() => new Date());

  const target = toPerson(user);
  const canManage = target !== null && can(me, "user.manage", { target });
  const lastActive = formatLastActive(user.lastSignInAt, now);

  let joined = "not yet";
  if (user.setupCompletedAt) {
    joined = formatDay(user.setupCompletedAt);
  }

  let invited = formatDay(user.invitedAt);
  if (user.invitedByName) {
    invited = `${invited} · by ${user.invitedByName}`;
  }

  return (
    <>
      <TopBar
        crumbs={[{ label: "Users", href: "/users" }, { label: user.name }]}
      />

      <PageContent>
        <div className="flex flex-wrap items-center gap-4.5">
          <Avatar name={user.name} tone={avatarToneFor(user)} size="xl" />
          <div className="min-w-0 flex-[1_1_20rem]">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-[-0.01em]">
                {user.name}
              </h1>
              <RolePill user={user} />
              <StatusPill user={user} />
            </div>
            <p className="mt-1 text-muted-foreground">
              {user.email} · {branchNamesOf(user)} · joined {joined} · last
              active {lastActive.toLowerCase()}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/users"
              className={buttonVariants({ variant: "outline" })}
            >
              {canManage ? "Cancel" : "Back"}
            </Link>
            {canManage ? (
              <Button type="submit" form={EDIT_USER_FORM_ID}>
                Save changes
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex max-w-[78rem] flex-wrap items-start gap-5">
          <div className="flex min-w-0 flex-[3_1_27rem] flex-col gap-5">
            <EditUserCard
              user={user}
              me={me}
              branches={branches}
              canManage={canManage}
            />
          </div>

          <div className="flex min-w-0 flex-[2_1_20rem] flex-col gap-5">
            <TwoStepCard user={user} canManage={canManage} />

            <Card>
              <CardHeader title="Activity" />
              <KeyValue label="Last sign-in">{lastActive}</KeyValue>
              <KeyValue label="Invited">{invited}</KeyValue>
              <KeyValue label="Setup finished">
                {user.setupCompletedAt
                  ? formatDay(user.setupCompletedAt)
                  : "Not yet"}
              </KeyValue>
            </Card>

            {canManage ? <AccessCard user={user} /> : null}
          </div>
        </div>
      </PageContent>
    </>
  );
}
