import "server-only";

import type { Prisma } from "@/generated/prisma/client";

// The events about a user that change no row of ours, or that deserve their
// own line in the log (ADR-027). The database accepts only these names.
export type UserAuditAction =
  | "USER_INVITED"
  | "INVITE_RESENT"
  | "MFA_RESET"
  | "USER_DEACTIVATED"
  | "USER_REACTIVATED";

export type UserAuditEvent = {
  action: UserAuditAction;
  // The user it happened to.
  targetUserId: string;
  // The branch it is filed under. Null for an Admin's event, which belongs
  // to no branch.
  branchId: string | null;
};

/**
 * Adds one entry about a user to the audit log.
 *
 * Most entries are written by the database itself when a row changes. Call
 * this for an event the row change does not describe, such as resetting a
 * person's two-step verification.
 *
 * It takes the transaction of withUser(), so the entry is saved together
 * with the change it describes, or not at all. The database reads the actor
 * from that transaction: nobody can log an event in another person's name.
 */
export async function recordAuditEvent(
  tx: Prisma.TransactionClient,
  event: UserAuditEvent,
): Promise<void> {
  // The function gives nothing back. "::text" turns that nothing into text,
  // which Prisma can read.
  await tx.$queryRaw`
    select app.record_audit_event(
      ${event.action},
      ${event.targetUserId}::uuid,
      ${event.branchId}::uuid
    )::text
  `;
}

// The sign-in events a person records about themselves (spec section 9).
export type SignInAuditAction = "LOGIN" | "LOGIN_FAILED" | "MFA_ENROLLED";

/** Adds one sign-in event about the person of this transaction. */
export async function recordSignInEvent(
  tx: Prisma.TransactionClient,
  action: SignInAuditAction,
): Promise<void> {
  await tx.$queryRaw`select app.record_sign_in_event(${action})::text`;
}
