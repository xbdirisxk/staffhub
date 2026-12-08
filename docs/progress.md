# Progress log

Newest first. One entry per session.

## 2026-12-08 — Automatic PR review
- **Done:** added a GitHub Actions workflow that reviews every pull request with Claude, using Zak's subscription token (`CLAUDE_CODE_OAUTH_TOKEN`). It focuses on database architecture, then security and privacy, then a light code pass. Rules in `.github/claude-review/review-guide.md`; how it works in `maintainer-guide/pr-review-bot.md`.
- **Zak's choices:** CHANGES NEEDED or BLOCKED blocks the merge, with a label (`claude-review-override`) to switch it off per PR; PRs that only touch docs or files outside the main code are skipped; performance is checked as suggestions that never block unless severe.
- **Next:** merge; add the "Claude review gate" required check in a ruleset on `main`; watch the first real review.
- **Open questions / blockers:** none.
- **Reviews run:** none (CI config only).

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
