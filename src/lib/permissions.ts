import { ROLES, type Role } from "@/features/users/roles";

// Who may do what. Every permission check in the app goes through can(), so
// the rules live in one place (spec section 4, ADR-027). No page, component
// or action compares a role itself.
//
// These are plain rules with no server code, so a screen can use them to hide
// a button and a Server Action can use them to refuse. The database enforces
// the same rules again (prisma/migrations), so a mistake here cannot open a
// door. The rules here exist to give the person a clear message before the
// database says no.

// The facts about a person that the rules need.
export type Person = {
  id: string;
  role: Role;
  // The branches the person is assigned to. Empty for an Admin, who works
  // across every branch.
  branchIds: string[];
};

// The role and branches a new user would be given.
export type NewUser = {
  role: Role;
  branchIds: string[];
};

// What each action needs to know before it can answer.
type ActionContexts = {
  // Open or work in one branch.
  "branch.access": { branchId: string };
  // Add a new branch.
  "branch.create": undefined;
  // Change, deactivate, reactivate or reset another user ("target"), or
  // invite a new one ("invite").
  "user.manage": { target: Person } | { invite: NewUser };
};

export type Action = keyof ActionContexts;

/**
 * Whether the person may do the action.
 *
 *   can(me, "branch.create")
 *   can(me, "branch.access", { branchId })
 *   can(me, "user.manage", { target: thatUser })
 *   can(me, "user.manage", { invite: { role: "HR", branchIds: [branchId] } })
 */
export function can<TAction extends Action>(
  actor: Person,
  action: TAction,
  ...context: ActionContexts[TAction] extends undefined
    ? []
    : [ActionContexts[TAction]]
): boolean {
  if (action === "branch.create") {
    return actor.role === "ADMIN";
  }

  if (action === "branch.access") {
    const { branchId } = context[0] as ActionContexts["branch.access"];
    return actor.role === "ADMIN" || actor.branchIds.includes(branchId);
  }

  if (action === "user.manage") {
    const details = context[0] as ActionContexts["user.manage"];
    if ("target" in details) {
      return canManage(actor, details.target);
    }
    return canInvite(actor, details.invite);
  }

  // An action nobody has written a rule for is refused.
  return false;
}

function canManage(actor: Person, target: Person): boolean {
  // Nobody manages their own account. This stops a person promoting
  // themselves, and stops the last Admin locking everyone out.
  if (actor.id === target.id) {
    return false;
  }

  if (actor.role === "ADMIN") {
    return true;
  }

  // A Branch Manager manages HR users who work in a branch they manage. An HR
  // user who also works in another branch still counts.
  if (actor.role === "BRANCH_MANAGER") {
    if (target.role !== "HR") {
      return false;
    }
    return target.branchIds.some((branchId) =>
      actor.branchIds.includes(branchId),
    );
  }

  return false;
}

function canInvite(actor: Person, invite: NewUser): boolean {
  // An Admin has no branch. Everyone else has at least one.
  if (invite.role === "ADMIN" && invite.branchIds.length > 0) {
    return false;
  }
  if (invite.role !== "ADMIN" && invite.branchIds.length === 0) {
    return false;
  }

  if (actor.role === "ADMIN") {
    return true;
  }

  // A Branch Manager invites HR users only, into one branch they manage. Any
  // further branch is for an Admin to add.
  if (actor.role === "BRANCH_MANAGER") {
    return (
      invite.role === "HR" &&
      invite.branchIds.length === 1 &&
      actor.branchIds.includes(invite.branchIds[0])
    );
  }

  return false;
}

/** The roles a person may give to a new user, for the role drop-down. */
export function rolesThatCanBeGivenBy(actor: Person): Role[] {
  if (actor.role === "ADMIN") {
    return [...ROLES];
  }
  if (actor.role === "BRANCH_MANAGER" && actor.branchIds.length > 0) {
    return ["HR"];
  }
  return [];
}

/** Whether the person may open the users pages at all. */
export function canManageSomeUsers(actor: Person): boolean {
  return rolesThatCanBeGivenBy(actor).length > 0;
}
