import "server-only";

import { createClient } from "@/lib/supabase/server";

import { toSignedInUser, type SignedInUser } from "./session-user";

// Server-only reads about the person making the request.
// They read cookies, so in a page they must run inside <Suspense>.

/**
 * The person making this request, or null when nobody is signed in.
 *
 * getClaims() checks that the session token is genuine before trusting it.
 *
 * The person may only have passed the password step. Use this in the sign-in
 * pages and actions. Everywhere else, use getFullySignedInUser().
 */
export async function getSignedInUser(): Promise<SignedInUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data) {
    return null;
  }

  return toSignedInUser(data.claims);
}

/**
 * The person making this request, but only when they are fully signed in:
 * their password and their two-step code were both accepted. Otherwise null.
 *
 * Every page, Route Handler and Server Action that touches staff data must
 * call this and stop when it gives null. The proxy is not enough: a Server
 * Action can be sent to any address the proxy allows, such as /sign-in.
 */
export async function getFullySignedInUser(): Promise<SignedInUser | null> {
  const user = await getSignedInUser();

  if (!user || user.level !== "full") {
    return null;
  }

  return user;
}

// Whether the signed-in person has finished setting up an authenticator app.
// "signed-out" means Supabase no longer accepts the session, for example
// because the person signed out on every device a moment ago.
export type AuthenticatorState = "set-up" | "not-set-up" | "signed-out";

/**
 * Asks Supabase directly, so the answer is always up to date.
 */
export async function getAuthenticatorState(): Promise<AuthenticatorState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.mfa.listFactors();

  if (error) {
    return "signed-out";
  }

  if (data.totp.length > 0) {
    return "set-up";
  }

  return "not-set-up";
}
