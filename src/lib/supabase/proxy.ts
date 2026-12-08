import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { decideAccess } from "@/features/auth/access-rules";
import { toSignedInUser, type SignInLevel } from "@/features/auth/session-user";

import { withSessionCookieProtection } from "./session-cookie";

/**
 * Runs on every matched request, from src/proxy.ts. It does two things:
 *
 * 1. Refreshes the Supabase Auth session and writes the refreshed cookies to
 *    the response.
 * 2. Turns away requests that are not signed in far enough for the address
 *    they ask for. The rules are in src/features/auth/access-rules.ts.
 *
 * This is only the first check. Every page, Route Handler and Server Action
 * must still check the user itself.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // With no Supabase project configured (.env.local missing) nobody can be
  // signed in, so everyone counts as signed out.
  let level: SignInLevel = "signed-out";

  if (supabaseUrl && supabaseKey) {
    // Create a new client on every request. Never store it in a global variable.
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(
              name,
              value,
              withSessionCookieProtection(options),
            ),
          );
          // Cache headers that stop a CDN caching a response that carries a session.
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    });

    // Do not run code between createServerClient and getClaims(). Removing this
    // call would leave sessions unrefreshed and sign users out at random.
    const { data } = await supabase.auth.getClaims();

    if (data) {
      level = toSignedInUser(data.claims).level;
    }
  }

  const decision = decideAccess(request.nextUrl.pathname, level);

  if (decision.kind === "allow") {
    return supabaseResponse;
  }

  let guardResponse: NextResponse;
  if (decision.kind === "refuse") {
    guardResponse = NextResponse.json(
      { error: "Not signed in" },
      { status: 401 },
    );
  } else {
    guardResponse = NextResponse.redirect(new URL(decision.to, request.url));
  }

  // A different response must carry the refreshed cookies and the cache
  // headers too, or the browser and server sessions fall out of sync.
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    guardResponse.cookies.set(cookie);
  });
  for (const headerName of ["cache-control", "expires", "pragma"]) {
    const headerValue = supabaseResponse.headers.get(headerName);
    if (headerValue) {
      guardResponse.headers.set(headerName, headerValue);
    }
  }

  return guardResponse;
}
