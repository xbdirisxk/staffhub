# Status

What is happening now. Update at the end of every session, together with `progress.md`.

Last updated: 2026-12-10

## Now
- **Auth step 4 (database) on `feat/auth-schema`: applied and tested on a local Docker database only (2026-12-10).** Not applied to the Supabase project: waiting for Zak to read the migration and set `DIRECT_URL` and `DATABASE_URL`. Branch Managers may now manage several branches, and a switched-off branch gives its staff no access (Zak, 2026-12-10).
- **Auth port, steps 1 to 3 built, waiting for Zak's review and commits:** foundations (`chore/auth-foundations`), then pure auth rules and the Supabase connection (`feat/auth-rules-supabase`). Not yet sent to Supabase: the auth settings in `supabase/config.toml` wait for `npx supabase link`, the diff and Zak's go-ahead.
- **F1 Project setup:** repository, Next.js app, husky hooks, Claude Code settings, agents and docs skeleton exist. Milestone M1 (lint, typecheck, Vitest, Playwright, CI, Sentry, design tokens) is not done yet.
- **Docs:** full docs set written on 2026-12-05.

## Next
1. Architecture session (`maintainer-guide/project-setup.md` §10, session 2): settle C5 (where migrations live) and write `architecture/overview.md` details and the first new ADRs.
2. M1 tooling (F1).
3. M2 schema and RLS (F2). Answer G18 and C3 first, or record the default.
4. M3 auth, roles and branches (F3, F4 branches). Zak wants auth, roles and onboarding next. Auth is copied from CareHub and adapted for branches and the three roles.

## Blocked or waiting on Zak
Nothing is blocked today. These must be answered before their feature starts (full list in `open-questions.md`):

| Before | Answer |
| --- | --- |
| M2 (F2) | G13 soft delete scope · C3 how transfers treat insert-only rows (can wait until M11 if the schema leaves room) |
| M3 (F3) | G20 2FA reset safeguards · G24 taking a person out of a branch |
| M4 (F5) | G1 not-hired status · G12 employment status changes · G17 employee number · OQ-05 HEIC |
| M5 (F6) | OQ-04 target times · G3 stage 1 · G5–G7 interview, references, identity |

## Recently done
- 2026-12-08 — auth port steps 1 to 3: tooling auth needs, pure auth rules with tests, proxy and access rules, Supabase Auth clients, `admin.ts` behind a lint rule, auth settings and email templates in the repo.
- 2026-12-05 — hosting recorded: Vercel at `staffhub.primewaycare.com` for development and tests, DigitalOcean later (ADR-029); C11 added.
- 2026-12-05 — Zak's auth answers recorded (ADR-023 to ADR-028); plan to copy CareHub's auth into StaffHub written.
- 2026-12-05 — docs set, open questions tracker.
- 2026-11-21 — repo set up through PR #1 (Next.js, husky, Claude Code agents, docs skeleton).
