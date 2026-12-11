import "server-only";

import {
  recordSignInEvent,
  type SignInAuditAction,
} from "@/features/audit/record-audit-event";
import { withNoUser, withUser } from "@/lib/db/with-user";

import type { SignedInUser } from "./session-user";
import { getUserContext, readClientIp } from "./user-context";

// Writes the sign-in events to the audit log (spec section 9): a sign-in, a
// wrong password or code, and a new authenticator app.
//
// A failure to write the entry never stops the person signing in. If the
// database cannot be reached they could not use the app anyway, and locking
// everyone out because of a log entry would be worse. Only the kind of error
// is printed, never the person's details.

function reportFailure(error: unknown) {
  let errorName = "unknown";
  if (error instanceof Error) {
    errorName = error.name;
  }
  console.error(`Could not write a sign-in audit entry: ${errorName}`);
}

/** Logs an event about the person who is signing in. */
export async function logSignInEvent(
  user: SignedInUser,
  action: SignInAuditAction,
): Promise<void> {
  try {
    const context = await getUserContext(user);
    await withUser(context, (tx) => recordSignInEvent(tx, action));
  } catch (error) {
    reportFailure(error);
  }
}

/**
 * Logs a wrong password. Nobody is signed in at that moment, so the database
 * is told there is no person, and it works out the account from the email.
 * It stores nothing for an email that is not a user, and never the email
 * itself.
 */
export async function logWrongPassword(email: string): Promise<void> {
  try {
    const clientIp = await readClientIp();
    await withNoUser(
      clientIp,
      (tx) => tx.$queryRaw`select app.record_failed_sign_in(${email})::text`,
    );
  } catch (error) {
    reportFailure(error);
  }
}
