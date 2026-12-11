import type { AvatarTone } from "@/components/ui/avatar";
import { Pill, type PillTone } from "@/components/ui/pill";

import { formatShortDay } from "../format";
import { roleTone } from "../role-details";
import { ROLE_NAMES, type Role } from "../roles";
import type { UserStatus, UserSummary } from "../schema";

// The pills that describe a user: their role, their status and their two-step
// verification. Kept together so every screen colours them the same.

type UserProps = {
  user: UserSummary;
};

export function RolePill({ user }: UserProps) {
  if (!user.role) {
    return <Pill tone="gray">No role</Pill>;
  }

  // A deactivated person's role is shown in grey.
  let tone: PillTone = roleTone[user.role];
  if (user.status === "DEACTIVATED") {
    tone = "gray";
  }

  return <Pill tone={tone}>{ROLE_NAMES[user.role]}</Pill>;
}

const statusTone: Record<UserStatus, PillTone> = {
  ACTIVE: "ok",
  INVITED: "warn",
  DEACTIVATED: "gray",
};

const statusLabel: Record<UserStatus, string> = {
  ACTIVE: "Active",
  INVITED: "Invited",
  DEACTIVATED: "Deactivated",
};

export function StatusPill({ user }: UserProps) {
  let text = statusLabel[user.status];

  // An invitation also shows the day it was sent.
  if (user.status === "INVITED") {
    text = `Invited · ${formatShortDay(user.invitedAt)}`;
  }

  return <Pill tone={statusTone[user.status]}>{text}</Pill>;
}

export function TwoStepPill({ user }: UserProps) {
  if (user.hasTwoStep) {
    return <Pill tone="ok">On</Pill>;
  }
  return <Pill tone="gray">Not set up</Pill>;
}

const avatarToneForRole: Record<Role, AvatarTone> = {
  HR: "blue",
  BRANCH_MANAGER: "teal",
  ADMIN: "purple",
};

// The colour of a user's initials: by role, and grey until they are active.
export function avatarToneFor(user: UserSummary): AvatarTone {
  if (user.status !== "ACTIVE" || !user.role) {
    return "gray";
  }
  return avatarToneForRole[user.role];
}

// Where a user works, in words: "All branches" for an Admin, otherwise the
// names of their branches that the signed-in person may see.
export function branchNamesOf(user: UserSummary): string {
  if (user.role === "ADMIN") {
    return "All branches";
  }
  if (user.branches.length === 0) {
    return "No open branch";
  }
  return user.branches.map((branch) => branch.name).join(", ");
}
