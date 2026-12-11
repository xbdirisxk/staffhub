import "server-only";

import { cookies } from "next/headers";

import type { MyProfile } from "@/features/users/data";
import { can } from "@/lib/permissions";

import {
  BRANCH_COOKIE_NAME,
  readBranchChoice,
  signBranchChoice,
} from "./branch-cookie";

// Which branch the signed-in person is working in right now.
//
// The choice is kept in a signed, http-only cookie (see branch-cookie.ts) and
// is checked against the person's assignments every time it is read. The
// database checks it once more on every query.

// The secret the cookie is stamped with. Without it no choice can be saved
// or trusted, and everyone works in their first branch.
function readSecret(): string | null {
  const secret = process.env.BRANCH_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    return null;
  }
  return secret;
}

/**
 * The branch the person is working in, or null when there is none.
 *
 * - A person who has chosen a branch they may open: that branch.
 * - Otherwise an HR user or a Branch Manager: their first branch by name.
 * - Otherwise an Admin: none, until they choose one.
 */
export async function getCurrentBranchId(
  profile: MyProfile,
): Promise<string | null> {
  const person = {
    id: profile.id,
    role: profile.role,
    branchIds: profile.branches.map((branch) => branch.id),
  };

  const secret = readSecret();
  if (secret) {
    const cookieStore = await cookies();
    const chosen = readBranchChoice(
      cookieStore.get(BRANCH_COOKIE_NAME)?.value,
      profile.id,
      secret,
    );
    if (chosen && can(person, "branch.access", { branchId: chosen })) {
      return chosen;
    }
  }

  if (profile.branches.length > 0) {
    return profile.branches[0].id;
  }
  return null;
}

/**
 * Remembers the branch the person chose. Call it only after checking that
 * they may open the branch. Returns false when the server has no secret to
 * stamp the cookie with.
 */
export async function saveCurrentBranch(
  userId: string,
  branchId: string,
): Promise<boolean> {
  const secret = readSecret();
  if (!secret) {
    return false;
  }

  const cookieStore = await cookies();
  cookieStore.set(
    BRANCH_COOKIE_NAME,
    signBranchChoice(branchId, userId, secret),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      // Thirty days. The choice is only a convenience: it is checked each time.
      maxAge: 60 * 60 * 24 * 30,
    },
  );
  return true;
}

/** Forgets the choice, for example when the person signs out. */
export async function forgetCurrentBranch(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(BRANCH_COOKIE_NAME);
}
