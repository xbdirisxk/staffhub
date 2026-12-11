import "server-only";

import { isIP } from "node:net";

import type { Prisma } from "@/generated/prisma/client";

import { getAppClient } from "./client";

// The ONLY way the web app reaches the database (ADR-001).
//
// Prisma normally connects as a login that skips the database's access rules.
// Then one forgotten "where branch_id = ..." in our code would show one
// branch's staff records to another branch. withUser() closes that gap: each
// request runs in one transaction that first tells the database who is asking
// and then switches to the "authenticated" role. From that point the
// database itself checks every row against the access rules.

export type UserContext = {
  // The signed-in person's id, from the verified session token.
  userId: string;
  // True when the two-step code was accepted (the token says "aal2").
  // The database gives nothing to a person who has only passed the password.
  passedTwoStep: boolean;
  // The branch the person is working in, or null when none is chosen.
  branchId: string | null;
  // The address the request came from, for the audit log. Null when unknown.
  clientIp: string | null;
};

// The part of Prisma that withUser() uses. Tests pass a stand-in.
export type TransactionRunner = {
  $transaction<TResult>(
    run: (tx: Prisma.TransactionClient) => Promise<TResult>,
  ): Promise<TResult>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Runs database queries as the signed-in person.
 *
 *   const users = await withUser(context, (tx) => tx.staffUser.findMany());
 *
 * Always use the "tx" that is passed in. Build the context only from the
 * session the server has verified, never from anything the browser sent.
 */
export function withUser<TResult>(
  context: UserContext,
  run: (tx: Prisma.TransactionClient) => Promise<TResult>,
): Promise<TResult> {
  return runAsUser(getAppClient(), context, run);
}

// The same, with the database client passed in so it can be tested.
export async function runAsUser<TResult>(
  client: TransactionRunner,
  context: UserContext,
  run: (tx: Prisma.TransactionClient) => Promise<TResult>,
): Promise<TResult> {
  if (!UUID_PATTERN.test(context.userId)) {
    throw new Error("withUser needs the signed-in person's id");
  }
  if (context.branchId !== null && !UUID_PATTERN.test(context.branchId)) {
    throw new Error("withUser was given a branch id that is not an id");
  }

  // Only the three facts the access rules read. No name and no email.
  const claims = JSON.stringify({
    sub: context.userId,
    role: "authenticated",
    aal: context.passedTwoStep ? "aal2" : "aal1",
  });
  const branchId = context.branchId ?? "";
  // An address that is not a real IP address is left out, not trusted.
  let clientIp = "";
  // An address with "%" (a network zone) is one the database cannot store.
  if (
    context.clientIp !== null &&
    isIP(context.clientIp) !== 0 &&
    !context.clientIp.includes("%")
  ) {
    clientIp = context.clientIp;
  }

  return client.$transaction(async (tx) => {
    // The "true" at the end of each set_config means "for this transaction
    // only". The connection goes back to a shared pool afterwards, and
    // nothing about this person may stay on it for the next request.
    await tx.$queryRaw`
      select
        set_config('request.jwt.claims', ${claims}, true),
        set_config('app.branch_id', ${branchId}, true),
        set_config('app.client_ip', ${clientIp}, true)
    `;
    // "local" has the same meaning: the role lasts until the transaction ends.
    await tx.$executeRaw`set local role authenticated`;

    return run(tx);
  });
}
