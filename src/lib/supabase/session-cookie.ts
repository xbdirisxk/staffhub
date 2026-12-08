// How the Supabase session cookies are written, in the proxy and on the server.
//
// Supabase's own defaults let JavaScript in the page read the cookies,
// because most apps also run a Supabase client in the browser. StaffHub has
// no browser client: only the server reads the session. So the cookies are
// hidden from page scripts, which stops a script injected into a page from
// stealing someone's session.

type CookieOptions = Record<string, unknown>;

export function withSessionCookieProtection<TOptions extends CookieOptions>(
  options: TOptions | undefined,
  isProduction: boolean = process.env.NODE_ENV === "production",
) {
  return {
    ...options,
    // Page scripts cannot read the cookie.
    httpOnly: true,
    // Sent over https only. Off on a developer's machine, where the app runs
    // on plain http://localhost.
    secure: isProduction,
  };
}
