import { createHmac, timingSafeEqual } from "node:crypto";

// The branch a person is working in is remembered in a cookie. The cookie is
// signed: the server adds a stamp made from the value and a secret only the
// server knows, and refuses a cookie whose stamp does not match. So nobody
// can write a cookie by hand, or copy one from another person, because the
// person's id is part of what is stamped.
//
// The stamp is not the only guard. On every request the branch is also
// checked against the person's assignments, here and again in the database.

export const BRANCH_COOKIE_NAME = "staffhub-branch";

function stampFor(branchId: string, userId: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`${branchId}.${userId}`)
    .digest("base64url");
}

/** The cookie's value for this person working in this branch. */
export function signBranchChoice(
  branchId: string,
  userId: string,
  secret: string,
): string {
  return `${branchId}.${stampFor(branchId, userId, secret)}`;
}

/**
 * The branch id inside a cookie value, or null when the value was not made
 * by this server for this person.
 */
export function readBranchChoice(
  cookieValue: string | undefined,
  userId: string,
  secret: string,
): string | null {
  if (!cookieValue) {
    return null;
  }

  const dotAt = cookieValue.indexOf(".");
  if (dotAt < 1) {
    return null;
  }
  const branchId = cookieValue.slice(0, dotAt);
  const givenStamp = Buffer.from(cookieValue.slice(dotAt + 1));
  const rightStamp = Buffer.from(stampFor(branchId, userId, secret));

  // Compared in a way that takes the same time whether or not they match, so
  // the time taken tells a guesser nothing.
  if (
    givenStamp.length !== rightStamp.length ||
    !timingSafeEqual(givenStamp, rightStamp)
  ) {
    return null;
  }
  return branchId;
}
