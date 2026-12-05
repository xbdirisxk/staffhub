# Testing

## What we test, and where
| Layer | Tool | Location | Must cover |
| --- | --- | --- | --- |
| Domain rules | Vitest | `src/features/**/*.test.ts`, beside each rule | Every stage dependency, date rule (pass, fail, override), gate requirement and compliance status case — aim for 100% |
| Permissions | Vitest | `src/lib/permissions.test.ts` | Every action key × every role |
| Database and RLS | Vitest against local Supabase | `tests/rls/` | Per table: cross-branch read/write denied, spoofed branch denied, soft-deleted rows hidden, forbidden operations fail; audit log immutable; sensitive tables per role |
| End-to-end | Playwright | `tests/e2e/` | Each milestone's "done when" test; applicant pages at a phone viewport |
| Status agreement | Vitest against local Supabase | `tests/rls/` or beside the SQL | TypeScript and SQL compliance status give the same answer on the same fixtures |

## Rules
- **Synthetic data only.** Use obviously fake names and numbers. Never copy real staff data into tests, fixtures or screenshots.
- Tests ship in the same pull request as the code.
- A bug fix starts with a failing test that reproduces it.
- Never weaken or delete a failing test to make a build pass; fix the code or discuss.

## Milestone "done when" tests
Every Phase 1 milestone's "done when" (AI spec §15) is an automated test where it can be. Each feature doc lists them under **Done when**.

## Test data
- Names obviously made up, from a fixed list in the seed. NI numbers in the invalid `QQ` prefix range, phone numbers from the Ofcom drama range, emails at `example.com`. Dates of birth synthetic.
- Upload fixtures are generated files; the EICAR string tests the virus scan.
- Never copy real staff data into tests, fixtures, logs, screenshots or prompts.

## Re-running
While fixing, re-run only the failing tests. Run the full suite before each stage is shown to Zak and before every PR.

## How to run
To be filled in during milestone M1 (commands, local Supabase start and reset, seeding).
