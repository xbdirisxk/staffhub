import "server-only";

import type { SignedInUser } from "@/features/auth/session-user";
import { getUserContext } from "@/features/auth/user-context";
import { withUser } from "@/lib/db/with-user";

import type { Branch } from "./schema";

// Server-only reads about branches, through withUser(), so the database
// decides which branches the signed-in person may see.

/**
 * The branches the signed-in person may see, by name.
 * An Admin gets every branch, including those that are switched off. Anyone
 * else gets the branches they are assigned to that are switched on.
 */
export async function listBranches(user: SignedInUser): Promise<Branch[]> {
  const context = await getUserContext(user);
  return withUser(context, (tx) =>
    tx.branch.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true, active: true },
    }),
  );
}
