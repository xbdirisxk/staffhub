# Changelog

Changes to the spec, decisions, open questions and docs structure. Newest first. Code changes are in git history and in each feature doc's change log.

| Date | Change | Where |
| --- | --- | --- |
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
