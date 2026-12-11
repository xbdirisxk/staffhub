# Testing

## What we test, and where
| Layer | Tool | Location | Must cover |
| --- | --- | --- | --- |
| Domain rules | Vitest | `src/features/**/*.test.ts`, beside each rule | Every stage dependency, date rule (pass, fail, override), gate requirement and compliance status case — aim for 100% |
| Shared helpers | Vitest | `src/lib/**/*.test.ts`, `src/components/**/*.test.ts`, beside each file | Action helpers and any shared rule |
| Permissions | Vitest | `src/lib/permissions.test.ts` | Every action key × every role |
| Database and RLS | SQL test files run by `npm run test:db` (as CareHub does), each inside a transaction that is rolled back | `prisma/tests/` | Per table: cross-branch read/write denied, spoofed branch denied, soft-deleted rows hidden, forbidden operations fail; audit log immutable; sensitive tables per role |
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
- `npm test` runs every unit test once. `npm run test:watch` re-runs them as files change.
- `npx vitest run src/features/auth` runs the tests in one folder.
- Unit tests run in Node with no browser and no database (`vitest.config.mts`). They pick up `src/**/*.test.ts` only; the RLS tests in `tests/rls/` get their own config when the database is built.
- Database tests on your own machine (nothing touches the real project):
  1. Start Docker, then `npm run supabase:local`. The first start downloads the images and takes several minutes. `npx supabase stop` ends it. (The script is `supabase start` with the outside email service switched off, so every email the local copy sends stops in its own inbox at `http://127.0.0.1:54324`.)
  2. `DIRECT_URL='postgresql://postgres:postgres@127.0.0.1:54322/postgres' npm run db:deploy` applies the migrations to the local database. That address and password are the same public defaults on every machine, so they are not a secret.
  3. The same prefix with `npm run test:db` runs the tests. A variable set in the terminal wins over `.env.local`, so check that the output says `127.0.0.1:54322`.
  4. While a migration has not reached the real project it may still be edited; start again from an empty local database with `npx supabase db reset`, then step 2.
- The database tests set any rows already in the database aside before they start and put everything back at the end (one transaction, rolled back), so they give the same answer on an empty database and on one with data in it.
- Browser tests (Playwright, `tests/e2e/*.spec.ts`): `npm run supabase:local`, then `npm run test:e2e`.
  - They start their own copy of the app on port 3100 with the local Supabase address and keys, and refuse to run if that address is not on this computer (`tests/e2e/support/local-supabase.ts`). They never read `.env.local` values for Supabase and never touch the real project.
  - Before the first test they apply any new migration to the local database.
  - Each test makes its own made-up people and branches ("Robin Sample 1a2b3c4d", `example.com`), so tests do not depend on each other. Nothing is cleaned up; `npx supabase db reset` empties the local database.
  - A test "has" an authenticator app by reading the key shown under the QR code and working out the six-digit code itself (`tests/e2e/support/one-time-code.ts`). A code is accepted once, so a test sometimes waits up to 30 seconds for the next one. The whole set takes about eight minutes.
  - `npx playwright test users.spec.ts` runs one file; `-g "part of a test name"` runs one test. After a failure, `npx playwright show-trace <path printed in the output>` replays what the browser saw.
  - First time on a machine: `npx playwright install chromium`.
- Still to add: seeding, the browser tests in CI.
