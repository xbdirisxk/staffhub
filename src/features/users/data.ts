import "server-only";

import { getFullySignedInUser } from "@/features/auth/data";
import type { SignedInUser } from "@/features/auth/session-user";
import { getUserContext } from "@/features/auth/user-context";
import { ActionError } from "@/lib/actions/action-error";
import { withUser } from "@/lib/db/with-user";
import { canManageSomeUsers, type Person } from "@/lib/permissions";

import { NOT_MANAGER_ERROR } from "./error-messages";
import { parseAllowedDomains } from "./invite-emails";
import type { BranchSummary, Role } from "./roles";
import type { UserStatus, UserSummary } from "./schema";

// Server-only reads about users. Every read here goes through withUser(), so
// the database decides which rows the signed-in person may see.

// The signed-in person's own account in StaffHub.
export type MyProfile = {
  id: string;
  name: string;
  email: string;
  role: Role;
  // The branches the person is assigned to that are switched on, by name.
  // Empty for an Admin, who works across every branch.
  branches: BranchSummary[];
};

/**
 * The signed-in person's profile, or null when they have none they may use.
 *
 * It is null when nobody is fully signed in, when the person has no account
 * in StaffHub, when their account is not active (still invited, or
 * deactivated) and when they hold no role. The database hides an account
 * from its owner in the middle two cases.
 */
export async function getMyProfile(): Promise<MyProfile | null> {
  const user = await getFullySignedInUser();
  if (!user) {
    return null;
  }
  return readProfile(user);
}

async function readProfile(user: SignedInUser): Promise<MyProfile | null> {
  const context = await getUserContext(user);
  const account = await withUser(context, (tx) =>
    tx.staffUser.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        roles: {
          where: { deletedAt: null },
          select: {
            role: true,
            // The database gives no branch for one that is switched off.
            branch: { select: { id: true, name: true, code: true } },
          },
        },
      },
    }),
  );

  if (!account || account.roles.length === 0) {
    return null;
  }

  const branches: BranchSummary[] = [];
  for (const roleRow of account.roles) {
    if (roleRow.branch) {
      branches.push(roleRow.branch);
    }
  }
  branches.sort((first, second) => first.name.localeCompare(second.name));

  return {
    id: account.id,
    name: account.fullName,
    email: account.email,
    // A person holds one kind of role, so every row carries the same one.
    role: account.roles[0].role,
    branches,
  };
}

/** The profile in the form the permission rules use. */
export function toPerson(profile: MyProfile): Person {
  return {
    id: profile.id,
    role: profile.role,
    branchIds: profile.branches.map((branch) => branch.id),
  };
}

// Who is asking, for a Server Action that manages users.
export type ActingManager = {
  // The verified session, for withUser().
  user: SignedInUser;
  profile: MyProfile;
  // The same person, in the form can() takes.
  person: Person;
};

/**
 * For a Server Action that only an Admin or a Branch Manager may run. Gives
 * the signed-in person, or stops the action with a message for them.
 */
export async function getActingManager(): Promise<ActingManager> {
  const user = await getFullySignedInUser();
  if (!user) {
    throw new ActionError(NOT_MANAGER_ERROR);
  }

  const profile = await readProfile(user);
  if (!profile) {
    throw new ActionError(NOT_MANAGER_ERROR);
  }

  const person = toPerson(profile);
  if (!canManageSomeUsers(person)) {
    throw new ActionError(NOT_MANAGER_ERROR);
  }

  return { user, profile, person };
}

// One row of app.list_users(), as the database gives it.
type UserRow = {
  id: string;
  full_name: string;
  email: string;
  status: UserStatus;
  role: Role | null;
  branches: BranchSummary[];
  invited_at: Date;
  invited_by_name: string | null;
  setup_completed_at: Date | null;
  last_sign_in_at: Date | null;
  has_two_step: boolean;
};

function toIsoText(date: Date | null): string | null {
  if (!date) {
    return null;
  }
  return date.toISOString();
}

/**
 * Every user the signed-in person may see, in name order.
 * An Admin gets everyone. A Branch Manager gets the people in the branches
 * they manage. Anyone else gets only themselves.
 *
 * It is a database function, and not a plain read, because the last sign-in
 * and the two-step state live in Supabase Auth's own tables.
 */
export async function listUsers(user: SignedInUser): Promise<UserSummary[]> {
  const context = await getUserContext(user);
  const rows = await withUser(
    context,
    (tx) => tx.$queryRaw<UserRow[]>`select * from app.list_users()`,
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.full_name,
    email: row.email,
    role: row.role,
    branches: row.branches.map((branch) => ({
      id: branch.id,
      name: branch.name,
      code: branch.code,
    })),
    status: row.status,
    invitedAt: row.invited_at.toISOString(),
    invitedByName: row.invited_by_name ?? "",
    setupCompletedAt: toIsoText(row.setup_completed_at),
    lastSignInAt: toIsoText(row.last_sign_in_at),
    hasTwoStep: row.has_two_step,
  }));
}

// What an action needs to know about the user it is asked to change.
export type TargetUser = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  // The same user, in the form can() takes. Their branches are the ones the
  // signed-in person may see.
  person: Person;
};

/**
 * One user, for an action that changes them. Null when there is no such user,
 * when the signed-in person may not see them, and when they hold no role.
 */
export async function findUser(
  user: SignedInUser,
  userId: string,
): Promise<TargetUser | null> {
  const context = await getUserContext(user);
  const account = await withUser(context, (tx) =>
    tx.staffUser.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
        roles: {
          where: { deletedAt: null },
          select: { role: true, branchId: true },
        },
      },
    }),
  );

  if (!account || account.roles.length === 0) {
    return null;
  }

  const branchIds: string[] = [];
  for (const roleRow of account.roles) {
    if (roleRow.branchId) {
      branchIds.push(roleRow.branchId);
    }
  }

  return {
    id: account.id,
    name: account.fullName,
    email: account.email,
    status: account.status,
    person: { id: account.id, role: account.roles[0].role, branchIds },
  };
}

/**
 * Asks the database whether the signed-in person may change this user. The
 * actions ask before they change anything in Supabase Auth, because the
 * database's rule is the one that counts.
 */
export async function databaseAllowsManaging(
  user: SignedInUser,
  userId: string,
): Promise<boolean> {
  const context = await getUserContext(user);
  const rows = await withUser(
    context,
    (tx) =>
      tx.$queryRaw<
        { allowed: boolean }[]
      >`select app.can_manage_user(${userId}::uuid) as allowed`,
  );
  return rows[0].allowed === true;
}

/**
 * The branch an event about this user is filed under in the audit log.
 * An Admin's events belong to no branch. A Branch Manager's go under a branch
 * they manage that the user works in. The database refuses any other.
 */
export function auditBranchFor(manager: Person, target: Person): string | null {
  if (manager.role === "ADMIN") {
    return null;
  }
  for (const branchId of target.branchIds) {
    if (manager.branchIds.includes(branchId)) {
      return branchId;
    }
  }
  return null;
}

/**
 * The company email domains an invitation may go to, from the setting
 * INVITE_EMAIL_DOMAINS, for example "primewaycare.com, primeway.co.uk".
 *
 * An empty list means the rule is off and any email may be invited.
 */
export function getAllowedInviteDomains(): string[] {
  return parseAllowedDomains(process.env.INVITE_EMAIL_DOMAINS);
}
