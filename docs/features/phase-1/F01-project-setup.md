# F1: Project setup and tooling

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | in progress | M1 | §2 item 1, §3, §13, §14, §15 | – | all |

## Purpose
A working, checked, monitored empty app so every later feature starts from the same safe base: strict TypeScript, lint rules that enforce the architecture, tests, CI and error monitoring without personal data.

## Includes
- Done already (PR #1): Next.js app, husky hooks blocking commits on `main`, Claude Code settings with deny rules, three review agents, security guidance, PR template, docs skeleton.
- M1: TypeScript strict; ESLint with `no-restricted-imports` blocking `src/lib/db/privileged` outside `worker/` and scripts; Prettier; Vitest; Playwright; shadcn/ui with tokens from the prototype CSS (blue accent `#2462C8`); Sentry EU with PII scrubbing and no DSN committed; GitHub Actions running lint, typecheck and tests on every PR; Dependabot and `npm audit` in CI; npm scripts; `.env.example` with names only.
- **Split of M1 (2026-12-08, Zak):** the parts auth needs were built first on `chore/auth-foundations`: packages, shadcn/ui with the blue tokens, Prettier, Vitest, the `typecheck`, `test` and `format` scripts, the TanStack Query provider, `src/lib/actions/`, `src/components/form/` and a placeholder home page. Still to do, on their own branch before the database step: Playwright, Sentry, GitHub Actions CI, Dependabot and `npm audit` in CI, and the ESLint rule for the privileged client.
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
- [x] Commands in `CLAUDE.md` are filled in and correct (`test:e2e` waits for Playwright).
- [x] Design tokens match the prototype's blue accent.

## Tests
| Type | What it proves |
| --- | --- |
| Lint fixture | Privileged import outside allowed folders fails |
| Vitest smoke | Test runner works |
| Playwright smoke | App loads |

## Code map
| Path | What it is |
| --- | --- |
| `package.json` | Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:watch`, `format`, `format:check` |
| `vitest.config.mts`, `src/test/empty.ts` | Unit tests in Node for `src/**/*.test.ts`. `server-only` is swapped for an empty file so server code can be tested |
| `.prettierrc.json`, `.prettierignore` | Prettier defaults. Docs written before Prettier are left alone |
| `components.json`, `src/lib/utils.ts` | shadcn/ui, style `base-nova` (built on Base UI, as in CareHub); `cn()` joins class names |
| `src/app/globals.css` | Design tokens from `docs/specs/design/prototype/index.html` (ADR-021). One light theme. The root font size is 90%, so sizes are in rem, never px |
| `src/app/layout.tsx` | Inter through `next/font` (served by the app, no call to Google), `lang="en-GB"`, `noindex` on every page |
| `src/app/providers.tsx` | TanStack Query provider (ADR-024) |
| `src/app/page.tsx` | Placeholder home page. Moves to `src/app/(app)/` when the signed-in home is built |
| `src/components/ui/` | `button`, `input`, `label`, `input-otp` |
| `src/components/form/` | `text-field`, `password-field`, `code-field`, `select-field`, `form-alert`, `submit-button`, `apply-action-errors` |
| `src/lib/actions/` | `createAction` (Zod check and the `{ ok, data }` / `{ ok, error, fieldErrors }` result), `ActionError`, `callAction`, types. **Not** the full action wrapper: the session, two-step, branch and `can()` checks are added in M3 |

## Impact if changed
Changing lint rules or tokens affects every feature. Removing the privileged-import rule removes a security control: needs an ADR.

## Maintainer notes
Variable names go in `../../maintainer-guide/environment-variables.md`.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-11-21 | Repo setup, hooks, agents, docs skeleton | #1 |
| 2026-12-08 | Foundations auth needs: packages, tokens, Prettier, Vitest, provider, action helpers, form fields, placeholder home | `chore/auth-foundations` |
