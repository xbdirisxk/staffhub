import "server-only";

import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { withSessionCookieProtection } from "./session-cookie";


/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * It carries the signed-in user's session from cookies.
 *
 * StaffHub uses it for Supabase Auth only (supabase.auth.*): who is signed
 * in, signing in and out, two-step codes. App tables are never read through
 * it; they go through Prisma inside withUser() (ADR-001).
 *
 * Create a new client for every request; never share one between requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  // The Supabase client reads the clock, to see whether the session is about
  // to run out. Next.js prepares pages ahead of a visit, and it refuses a
  // clock reading there because the time would be stale. io() tells Next.js
  // that everything after this line must wait for the real request. In a
  // Server Action or a Route Handler it does nothing.
  // See node_modules/next/dist/docs/01-app/03-api-reference/04-functions/io.md
  await io();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(
                name,
                value,
                withSessionCookieProtection(options),
              ),
            );
          } catch {
            // Called from a Server Component, which cannot write cookies.
            // Safe to ignore: the proxy refreshes the session on every request.
          }
        },
      },
    },
  );
}
