# Status

What is happening now. Update at the end of every session, together with `progress.md`.

Last updated: 2026-12-11

## Now
- **Auth is built (plan steps 1 to 7).** Steps 1 to 4 are on `main`. Steps 5 to 7 are on `feat/auth-sign-in`, waiting for Zak's review: sign-in, two-step, invitation and password reset screens; user management (invite, resend, deactivate, reactivate, reset two-step, edit); `can()`; the Branches page; the branch switcher; sign-in audit events; browser tests.
- **Before anyone can sign in to the real project, Zak must:** add `BRANCH_COOKIE_SECRET` to `.env.local` and Vercel, and `INVITE_EMAIL_DOMAINS` to Vercel; apply the `auth_events` migration if it is not applied yet (`npm run db:deploy`); make the first Admin (`maintainer-guide/first-admin.md`).
- **F1 Project setup:** lint, typecheck, Vitest, Prettier, database tests and Playwright work locally. Still missing from M1: CI for the tests, Sentry.

## Next
1. Zak reviews and merges `feat/auth-sign-in`, then tries scenarios 1 to 3 of F3 in the browser.
2. Answer G28 (limits on guessing a password or code) before real staff use the system. Zak answered G20 and G24 to G29 on 2026-12-11; still to build: the lock after 7 wrong tries (G28), the email after a two-step reset (G20), taking a person out of one branch (G24), changing a role (G25) and sign-in events for Branch Managers (G26). Each needs one more detail from Zak first (see `open-questions.md`). G30 (audit address after the move) is open.
3. Rest of M1: CI runs lint, typecheck, unit and browser tests; Sentry with PII scrubbing.
4. M4 worker profile (F5). Answer G23 (soft delete under RLS), G1, G12, G17 and OQ-05 first.

## Blocked or waiting on Zak
Nothing is blocked today. These must be answered before their feature starts (full list in `open-questions.md`):

| Before | Answer |
| --- | --- |
| M2 (F2) | G13 soft delete scope · C3 how transfers treat insert-only rows (can wait until M11 if the schema leaves room) |
| M3 (F3), defaults in use | G20 2FA reset safeguards · G24 taking a person out of a branch · G25 what an edit may change · G26 who reads sign-in events · G27 an Admin with no branch chosen |
| M4 (F5) | G1 not-hired status · G12 employment status changes · G17 employee number · OQ-05 HEIC |
| M5 (F6) | OQ-04 target times · G3 stage 1 · G5–G7 interview, references, identity |

## Recently done
- 2026-12-11 — auth plan steps 5 to 7: sign-in screens, user management, branches, branch switcher, audit events, browser tests.
- 2026-12-10 — auth plan step 4: the database (tables, access rules, `withUser()`), applied to the Supabase project.
- 2026-12-08 — auth port steps 1 to 3: tooling auth needs, pure auth rules with tests, proxy and access rules, Supabase Auth clients, `admin.ts` behind a lint rule, auth settings and email templates in the repo.
- 2026-12-05 — hosting recorded: Vercel at `staffhub.primewaycare.com` for development and tests, DigitalOcean later (ADR-029); C11 added.
- 2026-12-05 — Zak's auth answers recorded (ADR-023 to ADR-028); plan to copy CareHub's auth into StaffHub written.
- 2026-12-05 — docs set, open questions tracker.
- 2026-11-21 — repo set up through PR #1 (Next.js, husky, Claude Code agents, docs skeleton).
