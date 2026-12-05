# F1: Project setup and tooling

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | in progress | M1 | §2 item 1, §3, §13, §14, §15 | – | all |

## Purpose
A working, checked, monitored empty app so every later feature starts from the same safe base: strict TypeScript, lint rules that enforce the architecture, tests, CI and error monitoring without personal data.

## Includes
- Done already (PR #1): Next.js app, husky hooks blocking commits on `main`, Claude Code settings with deny rules, three review agents, security guidance, PR template, docs skeleton.
- M1: TypeScript strict; ESLint with `no-restricted-imports` blocking `src/lib/db/privileged` outside `worker/` and scripts; Prettier; Vitest; Playwright; shadcn/ui with tokens from the prototype CSS (blue accent `#2462C8`); Sentry EU with PII scrubbing and no DSN committed; GitHub Actions running lint, typecheck and tests on every PR; Dependabot and `npm audit` in CI; npm scripts; `.env.example` with names only.
- Fill in the Commands section of `CLAUDE.md` and "How to run" in `../../testing/README.md`.

## Excludes
Database schema (F2), auth (F3), any screens beyond an empty shell.

## Who can do what
Not applicable (no user actions).

## How it works
`../../maintainer-guide/project-setup.md` §10, session 4, holds the M1 prompt.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | A file in `src/app/` imports the privileged client | ESLint fails, CI fails | §7, §15 M1 |
| 2 | Sentry captures an error with a request body | Body and PII scrubbed; no session replay | §3, §13 |
| 3 | Someone adds a third-party script or analytics | Not allowed; CSP (F13) will block it | §3 |
| 4 | A dependency has a known vulnerability | `npm audit` / Dependabot flags it in CI | §13 |
| 5 | Sentry runs in the EU, not London | Allowed only with no personal data; note in DPIA | C8 |

## Data and RLS
None.

## Security and privacy
Secrets never committed (`.env*` ignored, Claude Code denied from reading them). No `NEXT_PUBLIC_` secret. Sentry: `sendDefaultPii: false`, scrub bodies, no replay. CI must not need real secrets.

## Risks to confirm
- C5 — where migrations live affects the folder and scripts set up here.
- C8 — Sentry in the EU region.
- GitHub rulesets on a private repo need a paid plan (`../../maintainer-guide/project-setup.md` §8).

## Human review checkpoints
- **Plan:** the list of tools and versions; nothing outside the fixed stack.
- **Build:** run `npm run lint`, `typecheck`, `test` yourself; open a PR and watch CI go green; try importing the privileged client in a page and see lint fail.
- **Before merge:** `security-reviewer` verdict; Sentry config shows scrubbing; no DSN or keys in the diff.

## Done when
- [ ] CI is green on an empty app.
- [ ] The ESLint rule blocking the privileged Prisma import exists and is tested.
- [ ] Commands in `CLAUDE.md` are filled in and correct.
- [ ] Design tokens match the prototype's blue accent.

## Tests
| Type | What it proves |
| --- | --- |
| Lint fixture | Privileged import outside allowed folders fails |
| Vitest smoke | Test runner works |
| Playwright smoke | App loads |

## Code map
To fill in during M1.

## Impact if changed
Changing lint rules or tokens affects every feature. Removing the privileged-import rule removes a security control: needs an ADR.

## Maintainer notes
Variable names go in `../../maintainer-guide/environment-variables.md`.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-11-21 | Repo setup, hooks, agents, docs skeleton | #1 |
