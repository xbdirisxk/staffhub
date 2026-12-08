# Progress log

Newest first. One entry per session.

## 2026-12-08 — Security follow-ups and auth step 4 (database)
- **Done (on `feat/auth-schema`, stacked on `chore/auth-foundations`):** security follow-ups Zak agreed: 12 hour session time-box (OQ-11 answered), blank templates for the unused Supabase email kinds, Data API offers no schema, basic security headers. Open questions updated: OQ-11, C5 (Prisma), G18 (yes, as CareHub); G21 and G22 added. Step 4 written: `auth_core` migration, Prisma 7 schema and config, `src/lib/db/client.ts` and `with-user.ts` with tests, lint rules for both, `prisma/tests/auth_core.test.sql`, variable names.
- **Not done:** the migration is not applied and the database tests have not run: there is no local database (Docker is not running) and applying to Supabase waits for Zak. `npx supabase config diff` hangs in Claude Code's shell; Zak runs it and `config push` in his own terminal.
- **Next:** Zak reads the migration; sets `DIRECT_URL`; `npm run db:deploy`; sets the `staffhub_app` password and `DATABASE_URL`; `npm run test:db`. Then step 5 (sign-in screens), step 6 (user management), step 7.
- **Open questions / blockers:** G21 (one kind of role per person), G22 (audit log owner), G15, G20. An npm override pins `effect` to a patched release for Prisma's command line.
- **Database review (db-rls-reviewer, 2026-12-08):** no cross-branch read hole. Fixed: Prisma inserts now leave defaulted columns to the database (the column grants would have refused them); a Branch Manager's invite can be read back; `record_audit_event` only accepts events about a user the person manages; the last active Admin cannot be deactivated; function rights granted by name; `service_role`, sequences and default privileges closed; a user change by an Admin is filed under no branch; lint also blocks `pg`, the connection strings and unsafe raw SQL. Open: G23 (soft delete under RLS). Not yet checked against a real database.
- **Reviews run:** db-rls-reviewer (step 4).

## 2026-12-08 — Auth port steps 1 to 3
- **Done:** step 1 (`chore/auth-foundations`): packages, shadcn/ui with the blue tokens, Prettier, Vitest, `typecheck`/`test`/`format` scripts, TanStack Query provider, `src/lib/actions/`, `src/components/form/`, four UI parts, placeholder home page, Commands in CLAUDE.md. Steps 2 and 3 (`feat/auth-rules-supabase`): `src/features/auth/` pure rules and schemas with tests (idle 720 minutes, storage key `staffhub-last-active`), `src/proxy.ts`, `src/lib/supabase/` (server, proxy, `admin.ts` as named functions with an ESLint rule), auth settings in `supabase/config.toml`, email templates, `.env.example`, `maintainer-guide/environment-variables.md`.
- **Changed from CareHub, on purpose:** `createAction` logs only an error's name; `admin.ts` exports functions, not the client (ADR-025), and reports error codes, not messages; test names are made up; the Supabase clients have no Data API types.
- **Security review (security-reviewer, 2026-12-08):** no critical or high findings; safe to deploy as it stands. Fixed in this change: session cookies are now `httpOnly` (and `secure` in production); the lint rule for `admin.ts` covers more import forms and blocks reading `SUPABASE_SECRET_KEY` anywhere else; `removeInvitedSignIn` refuses an account that has signed in; a missing secret key no longer names itself to the browser; test emails use `example.com`. Left for Zak to decide: an absolute session limit (`timebox`, OQ-11) before `config push`; Supabase's default magic-link and email-change emails are still open to anyone with the publishable key (blank those templates or add a hook, with the sign-in screens); turn the Data API off for app schemas before the first table (step 4); basic security headers (plan step 7, but `Referrer-Policy` matters once `/auth/confirm` exists); the proxy matcher skips paths ending in an image extension, so a later route such as `/api/files/1.jpg` must not rely on it; reset links live 24 hours in Supabase and 30 minutes only in our code; leaked-password protection is set in the dashboard; `removeInvitedSignIn` is not in ADR-025's list of functions.
- **Next:** Zak runs `npx supabase login` and `link`; then `npx supabase config diff`, shown to Zak, then `config push`. Rest of M1 (Playwright, CI, Sentry) on its own branch. Then step 4 (database): answer G18 first.
- **Open questions / blockers:** the `/` page cannot be seen until sign-in works, because the access rules send signed-out visitors to `/sign-in` (placeholder there). The email sender address is the same as CareHub's (`no-reply@primewaycare.com`) with a different sender name: confirm. ADR-025's "sign out a user's sessions" has no Supabase admin call that takes a user id (G20, step 6). ADR-026 names the constant `IDLE_TIMEOUT_MINUTES`; the code keeps CareHub's `IDLE_SIGN_OUT_MINUTES`. `open-questions.md` still shows C5 as open though the plan says it was answered on 2026-12-06. The plan's step 2 line names `lib/domain/auth/`; the code follows ADR-023 (`src/features/auth/`).
- **Reviews run:** architect (before step 1), security-reviewer (before the pull requests).

## 2026-12-05 — Auth plan and Zak's answers
- **Done:** planned copying CareHub's auth into StaffHub (file map, role changes, steps, Supabase checklist). Recorded Zak's answers: one folder per feature (ADR-023), TanStack Query (ADR-024), secret key for Auth admin calls in the web app (ADR-025), idle 12 hours (ADR-026), user management rules and three account states (ADR-027), Resend (ADR-028). Updated CLAUDE.md, both specs and the docs that repeat these rules.
- **Next:** foundations for auth (M1 parts), then the port in the plan's order.
- **Open questions / blockers:** OQ-11 absolute session length (now the same 12 hours as the idle limit); G15 who adds a second branch for HR; whether `withUser()` and Prisma come before the auth port (plan D3) and whether D4 items follow the port.
- **Reviews run:** none (docs only).

## 2026-12-05 — Full documentation set
- **Done:** wrote the docs set from spec v3 and the project context: overview, roadmap, status, glossary, changelog, open questions (OQ-01 to OQ-13, C1 to C10, G1 to G19), domain rules, architecture, flows, ADR-002 to ADR-022, a doc for every feature F1 to F28, testing, security and maintainer pages. Updated CLAUDE.md, README, PR template and agents to point at them.
- **Next:** architecture session (C5), then M1.
- **Open questions / blockers:** see `status.md` → "Blocked or waiting on Zak".
- **Reviews run:** none (docs only).

## Template
## YYYY-MM-DD — session title
- **Done:**
- **Next:**
- **Open questions / blockers:**
- **Reviews run:** architect / db-rls-reviewer / security-reviewer
