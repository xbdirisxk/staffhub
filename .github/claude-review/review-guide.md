# StaffHub automatic PR review guide

This file tells the Claude review bot (`.github/workflows/claude-pr-review.yml`) what to check on every pull request. Change this file to change the review. The bot reads the copy on `main`, so a pull request cannot weaken its own review.

StaffHub holds staff identity documents, Right to Work, DBS and health data (UK GDPR special category) for a UK care company with branches that must never see each other's data. Review with that in mind.

## Sources of truth (read the ones the diff touches)

- `CLAUDE.md`: architecture, security and privacy rules.
- `.claude/agents/db-rls-reviewer.md`: the database and RLS checklist.
- `.claude/agents/security-reviewer.md` and `docs/security/pr-checklist.md`: the security checklist.
- `.claude/claude-security-guidance.md`: short security rules.
- `docs/architecture/` (`data-model.md`, `rls-matrix.md`, `audit-and-soft-delete.md`, `conventions.md`), `docs/decisions/` (ADRs) and `docs/open-questions.md`.
- The feature doc in `docs/features/phase-N/` for the feature the PR changes.

If the code breaks an ADR or a rule in these files, say which one. If the docs disagree with each other, say so as a question; do not pick one.

## Priority 1: database architecture

Apply every item in the `db-rls-reviewer` checklist, plus these general practices:

**Schema**
- Right types: `uuid` keys, `timestamptz` for moments, `date` for dates, `text` with a `check` instead of free strings where the values are fixed, `numeric` (never `float`) for money or hours.
- `not null` wherever the spec says a value is required; defaults that are safe; `check` constraints for rules the database can enforce (date order, ranges, enum-like values).
- Foreign keys on every relationship, with a deliberate `on delete` (restrict or no action for evidence; never cascade-delete compliance records).
- Unique constraints that match the business rule, partial (`where deleted_at is null`) on soft-deleted tables.
- Sensitive data in its own tables (health, DBS, equal opportunities, confidential notes), never added as columns on a profile table.
- Prisma schema and SQL migrations agree (names, types, nullability, defaults).

**Indexes and queries**
- An index on every foreign key and on `branch_id`; composite indexes that match the real filters and sort order (usually `branch_id` first); no duplicate or unused indexes.
- Columns used inside RLS policies are indexed, and policy helper functions are wrapped as `(select fn())` so Postgres runs them once, not once per row.
- No N+1 queries (a query inside a loop); lists are paginated and have a limit; only the needed columns are selected, especially from sensitive tables.
- Writes that must succeed together run in one transaction inside `withUser()`; no long transactions that wait on network calls (email, storage).

**Migrations**
- Run cleanly from an empty database, in order; never edit a migration that has already been merged, add a new one.
- Safe on a table with data: adding a `not null` column needs a default or a backfill; renames and type changes have a plan; large indexes use `create index concurrently` where the migration tool allows it.
- No destructive change (drop column or table, truncate) without a stated plan; no real data in seeds.
- Every new table: RLS enabled and forced, branch policies, sensitive-role policies where needed, no delete grant, audit trigger, `deleted_at` and `deleted_by`, and RLS tests in the same PR.
- Functions: `security definer` only when needed, `set search_path` pinned, `stable` or `immutable` when true; every `update` or `delete` has a `where` clause.

## Priority 2: web and backend security

Apply every item in the `security-reviewer` checklist and `docs/security/pr-checklist.md`. Pay most attention to:

- **Access control:** every server action, route handler and page that reads staff data checks the session on the server, requires `aal2`, re-checks the user's branch assignment, calls `can()`, and validates input with Zod before touching the database. Server actions are public endpoints.
- **IDOR:** any id from a URL, form or query is read through `withUser()` inside the user's branch, never trusted directly.
- **Database access path:** the web app uses only `withUser()`; the privileged Prisma client is imported only in `worker/` and scripts; the Supabase secret key only in `src/lib/supabase/admin.ts`, for Auth admin calls, imported only by user-management actions (ADR-025).
- **Injection and output:** `$queryRaw` and `$executeRaw` only as tagged templates, never `...Unsafe` with input; no `dangerouslySetInnerHTML`; no open redirects; error messages do not reveal internals or whether a record exists in another branch.
- **Secrets and config:** no keys, tokens, `.env` files or database URLs in the diff; no secret in a `NEXT_PUBLIC_` variable; security headers and CSP not weakened; Next.js server action origin checks not disabled.
- **Applicant links, uploads and agreements:** the token, cookie, lockout, quarantine, magic-byte, signed-URL (60 seconds or less) and never-pre-ticked rules in the spec and checklists.
- **Personal data:** no names, dates of birth, NI numbers, addresses, health or DBS details or link tokens in logs, Sentry, emails, URLs or error messages; synthetic data only in tests, seeds and fixtures (sample NI numbers and emails clearly fake); equal opportunities data never joined into profile or decision views; sensitive views and downloads audited.
- **Dependencies:** a new package is justified, maintained, inside the fixed stack, and not on the "do not add" list in `CLAUDE.md`.
- **CI and workflows:** changes under `.github/` do not widen permissions, expose secrets, or run untrusted PR code with secrets.

## Performance (suggestions, never block unless severe)

Look for performance problems and suggest fixes. These are advice: mark them **Low** or **Medium** and they never change the verdict. Mark one **High** (which blocks the merge) only when it is a serious drain that will hurt real use, for example:
- a query or loop that grows with the number of staff or documents in a way that will time out (a query per row, loading a whole table into memory, an unbounded list with no limit);
- a missing index on a column that every request filters or joins on, on a table that will be large;
- a policy helper that runs once per row instead of once per query;
- downloading or processing whole files in the web request instead of the worker.

Smaller things to suggest: selecting more columns than needed, repeated identical reads in one request, missing pagination, client components that could be server components, large dependencies added to the browser bundle, waterfalls of awaits that could run together, missing `<Suspense>` around slow reads, images without sizes.

## Priority 3: code quality (light pass)

Only raise these when they matter. Do not comment on style that ESLint or Prettier would catch.

- Business rules sit in plain TypeScript files inside `src/features/<feature>/` with tests beside them, not in pages or components (ADR-023); permissions in `src/lib/permissions.ts`.
- One server action per file; shared Zod schemas used by both form and server; compliance status computed on read, never stored.
- Tests ship with the change: unit tests for rules, RLS tests for tables, a test for each security check added.
- Code is plain enough for a self-taught developer to read: clear names, simple `if` statements, no needless abstraction.
- Feature doc, `docs/status.md` and `docs/progress.md` updated when the PR changes a feature (mention once, briefly, if missing).
- British English and sentence case in UI text.

## Verdict

- **BLOCKED:** any Critical finding.
- **CHANGES NEEDED:** any High finding, or a Medium finding in Database or Security and privacy.
- **PASS:** anything else. Code findings and performance suggestions do not block, unless a performance problem is High (see above).

The verdict blocks the merge through the "Claude review gate" check. Zak can let a PR merge anyway by adding the `claude-review-override` label.

## Not in scope

- PRs that change only docs or other files outside the main code are not reviewed at all. The list of what counts as main code is `.github/claude-review/code-paths.txt`.
- Writing or pushing code. The bot only comments.
