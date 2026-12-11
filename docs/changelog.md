# Changelog

Changes to the spec, decisions, open questions and docs structure. Newest first. Code changes are in git history and in each feature doc's change log.

| Date | Change | Where |
| --- | --- | --- |
| 2026-12-11 | Zak's answers: G24 (an Admin can deactivate a person or take them out of one branch), G25 (name; an Admin may also change the role and add a branch), G26 (a Branch Manager reads the sign-in events of their HR users), G27 and G29 (keep as built). Partly: G28 (lock after 7 wrong tries; length of the lock still open), G20 (the user is emailed after a two-step reset; identity check still open). None of the new behaviour is built yet | `open-questions.md` |
| 2026-12-11 | Auth steps 5 to 7 built. New questions G25 (what an edit may change), G26 (who reads sign-in events), G27 (an Admin with no branch chosen), G28 (limits on guessing a password or code: decide before real use), G29 (a Branch Manager learns whether an email is a user), each with the default used. G20 default now built in part: a two-step reset signs the person out everywhere. New variables `BRANCH_COOKIE_SECRET` and `INVITE_EMAIL_DOMAINS`. Browser tests documented. Spec table corrected: a Branch Manager's `branch.access` is one or more branches (ADR-027 as amended 2026-12-10). Later-improvements rows 3 to 6 | `open-questions.md`, `maintainer-guide/environment-variables.md`, `testing/README.md`, `specs/staffhub-spec-v3-ai.md`, `architecture/`, F03, F04, `later-improvements.md` |
| 2026-12-11 | New `later-improvements.md`: things to look at again once the system is complete. First rows: IPv4 or IPv6 for the database connections, and connection efficiency | `later-improvements.md`, `README.md`, `maintainer-guide/environment-variables.md` |
| 2026-12-10 | Zak: a Branch Manager may manage more than one branch (ADR-027 amended); G15 answered (only an Admin gives a person another branch); G21 answered (one kind of role per person); a switched-off branch gives its HR users and Branch Managers no access and an Admin can switch it back on; G24 added (taking a person out of a branch) | ADR-027, `specs/`, `domain/roles-and-permissions.md`, `open-questions.md`, F03, F04, `rls-matrix.md` |
| 2026-12-08 | Answered: OQ-11 (absolute session 12 hours), C5 (Prisma migrate with hand-written SQL in its migration files), G18 (RLS also checks `aal2`, as CareHub). Data API offers no schema; unused Supabase email kinds carry no link; basic security headers | `open-questions.md`, `supabase/config.toml`, `next.config.ts` |
| 2026-12-05 | Hosting: Vercel during development and production tests at `staffhub.primewaycare.com` and `staffhub-one.vercel.app`, then DigitalOcean (ADR-029). C11 added | `CLAUDE.md`, `specs/`, `architecture/environments.md`, `security/go-live-checklist.md`, `open-questions.md` |
| 2026-12-05 | Zak's answers from the auth planning thread: code in one folder per feature (ADR-023); TanStack Query allowed (ADR-024); secret key in the web app for Auth admin calls (ADR-025); idle 12 hours (ADR-026); Branch Managers manage HR only, may reset their 2FA, three account states (ADR-027); Resend (ADR-028). OQ-06, G14, G19 answered; G15 partly. Specs amended to match | `CLAUDE.md`, `specs/`, `decisions/`, `open-questions.md`, `domain/`, `architecture/`, F3 |
| 2026-12-05 | Full docs set written: overview, roadmap, status, open questions, glossary, domain rules, architecture, ADR-002 to ADR-022, feature docs for all 28 features | `docs/` |
| 2026-12-05 | Decided: the docs structure and the feature build loop (plan, UI, server, connect, with review stops) | ADR-022 |
| 2026-12-05 | OQ-13 answered (Admin only, as in the spec); C7 and C10 closed | `open-questions.md` |
| 2026-12-05 | Contradictions C1–C10 and gaps G1–G19 recorded, with defaults | `open-questions.md` |
| 2026-12-01 | Project context received; its 21 decisions recorded as ADR-001 to ADR-021 | `specs/project-context.md`, `decisions/` |
| 2026-11-21 | Prototype aligned with spec v3 | `specs/design/prototype/` |
| 2026-11-20 | Spec v3 replaces v2 (see "Changes from v2" in the readable spec) | `specs/` |
| 2026-11-20 | ADR-001: Prisma through `withUser()` | `decisions/` |
