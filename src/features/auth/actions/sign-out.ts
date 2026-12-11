"use server";

import { createAction } from "@/lib/actions/create-action";
import { forgetCurrentBranch } from "@/features/branches/current-branch";
import { createClient } from "@/lib/supabase/server";

import { noInputSchema } from "../schema";

/**
 * Signs the person out of this browser and removes the session cookie.
 *
 * "local" leaves their other devices signed in. It is also what the idle
 * timer calls, and one idle computer should not sign out another.
 *
 * Returns the page to go to next: sign in.
 */
export const signOut = createAction(noInputSchema, async () => {
  const supabase = await createClient();

  await supabase.auth.signOut({ scope: "local" });

  // The next person to use this browser starts with no branch chosen.
  await forgetCurrentBranch();

  return { next: "/sign-in" };
});
