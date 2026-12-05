# Status

What is happening now. Update at the end of every session, together with `progress.md`.

Last updated: 2026-12-05

## Now
- **F1 Project setup:** repository, Next.js app, husky hooks, Claude Code settings, agents and docs skeleton exist. Milestone M1 (lint, typecheck, Vitest, Playwright, CI, Sentry, design tokens) is not done yet.
- **Docs:** full docs set written on 2026-12-05.

## Next
1. Architecture session (`maintainer-guide/project-setup.md` §10, session 2): settle C5 (where migrations live) and write `architecture/overview.md` details and the first new ADRs.
2. M1 tooling (F1).
3. M2 schema and RLS (F2). Answer G18 and C3 first, or record the default.
4. M3 auth, roles and branches (F3, F4 branches). Zak wants auth, roles and onboarding next.

## Blocked or waiting on Zak
Nothing is blocked today. These must be answered before their feature starts (full list in `open-questions.md`):

| Before | Answer |
| --- | --- |
| M2 (F2) | C5 migrations home · G18 `aal2` in RLS · G13 soft delete scope · C3 how transfers treat insert-only rows (can wait until M11 if the schema leaves room) |
| M3 (F3) | OQ-06 email provider (or use the dev catcher, G19) · OQ-11 session length · G14 2FA resets · G15 multi-branch HR |
| M4 (F5) | G1 not-hired status · G12 employment status changes · G17 employee number · OQ-05 HEIC |
| M5 (F6) | OQ-04 target times · G3 stage 1 · G5–G7 interview, references, identity |

## Recently done
- 2026-12-05 — docs set, open questions tracker.
- 2026-11-21 — repo set up through PR #1 (Next.js, husky, Claude Code agents, docs skeleton).
