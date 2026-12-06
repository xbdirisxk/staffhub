# ADR-025: The web app may use the Supabase secret key for Auth admin calls only

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** F3
- **Source:** Zak, in the auth planning thread (plan decision D2)

## Context
The spec said only the worker holds the service-role (secret) key. But inviting a user, blocking a deactivated user's sign-in and removing a lost authenticator app can only be done with that key: Supabase Auth has no other way. CareHub does these from its web app, in one file.

## Options considered
1. **Web app holds the key for Auth admin calls only** — as CareHub; simple; the key is on the web server.
2. **Send these jobs to the worker** — keeps the key off the web server, but the worker does not exist until M8, so user management would wait.
3. **Do them by hand in the Supabase dashboard** — breaks the app: a dashboard invite has no StaffHub user row.

## Decision
Option 1. The key is read only in `src/lib/supabase/admin.ts` (marked `server-only`). It is used only after the action has checked who is asking and `can()` allows it, and only for Supabase Auth admin calls (invite, re-send invite, block or unblock a sign-in, remove an authenticator app). App tables are never read or written with it; they go through `withUser()`.

## Why
User management is needed in M3, and the worker comes much later.

## Consequences
- A leak of the web server's environment now exposes the secret key. The key also bypasses RLS on Storage (identity, Right to Work, DBS and health files) and on any table reachable through the API, not only Auth. Keep it only in DigitalOcean's encrypted settings, never `NEXT_PUBLIC_`, and use a separate `sb_secret_` key made for the web app, so it can be revoked on its own (never the legacy `service_role` JWT).
- `admin.ts` is the only file that reads the key. It never exports the client: it exports only named functions (invite, re-send invite, block or unblock a sign-in, remove an authenticator app, sign out a user's sessions). Using it for Storage or any table is forbidden.
- `admin.ts` may be imported only by the user-management actions (`src/features/users/actions/`). An ESLint `no-restricted-imports` rule enforces this, as for the privileged Prisma client, and `security-reviewer` checks it.
- The web app still never holds the privileged database URL.
- Revisit when the worker exists: these calls could move there.
