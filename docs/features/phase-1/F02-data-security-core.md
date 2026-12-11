# F2: Data and security core

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | in progress (auth tables, helpers, `withUser()` written; migration applied and tested on a local database only, not on the Supabase project) | M2 | §7, §8, §9, §16 (readable) | F1 | every data feature |

## Purpose
The schema and the database-side protection every feature relies on: branch separation in the database, an audit trail CQC can trust, and soft delete. A mistake here can expose one branch's health or DBS data to another.

## Includes
- All Phase 1 tables and enums from `../../architecture/data-model.md`, as SQL migrations.
- RLS enabled on every table; standard branch policy; separate policies for sensitive tables; grants (no delete for `authenticated`, nothing for `anon`); Data API off for app tables.
- Helper functions `app.current_user_id()`, `app.current_branch_id()`, `app.has_branch_access()`, `app.has_role()`.
- `withUser()` and `privileged.ts` (`src/lib/db/`).
- Generic audit trigger `app.audit_row()`; `audit_log` owned by a dedicated role, append-only.
- Soft delete columns and hidden-by-policy behaviour.
- SQL view/function for compliance status filtering (may land with F8).
- Synthetic seed data.

## Excludes
Screens (none). App-level audit events are written by their features. Bin screen (F20).

## Who can do what
Defined by the RLS matrix: `../../architecture/rls-matrix.md`.

## How it works
`../../architecture/rls-matrix.md`, `../../architecture/audit-and-soft-delete.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | HR in branch A queries a branch B worker id | No row returned | §7 |
| 2 | `app.branch_id` set to a branch the user is not assigned to | Denied by `has_branch_access` | §7 |
| 3 | Soft-deleted row | Invisible to select and update | §7 |
| 4 | `authenticated` tries update/delete/truncate on `audit_log` | Refused | §9 |
| 5 | Hard delete from the app | Refused: no delete grant | §7 |
| 6 | Pooled connection reused by the next request | No setting leaks: all `set_config` are transaction-local | §7 |
| 7 | Update to an `agreement` row | Refused (insert-only) | §10a |
| 8 | Audit row for a `secure_link` change | `token_hash` redacted | §9 |
| 9 | Admin (branch null) | Access to any branch, still one at a time via `app.branch_id` | §4, §5 |
| 10 | Transfer needs to change insert-only rows | Not specified; see C3 | C3 |

## Data and RLS
Every table. See the data model and RLS matrix.

## Security and privacy
Two independent layers; privileged credentials only in the worker; audit immutable; sensitive tables with own policies so a Recruitment role can be excluded later.

## Risks to confirm
- C5 — migrations home (decide before M2).
- G18 — should policies also check `aal2`?
- C3 — transfers vs insert-only rows: leave room in the schema.
- G13 — what is deletable in Phase 1.
- G1, G2, G8–G10, G17 — columns that may be needed (not-hired status, mandatory flag, services).

## Human review checkpoints
- **Plan:** the data model and RLS matrix, table by table; every TBC that touches the schema asked.
- **Server:** Claude explains each policy in plain words; read `db-rls-reviewer`'s report; watch the RLS test suite run and fail when a policy is removed on purpose.
- **Before merge:** the seed has no real data; grants checked; `security-reviewer` verdict.

## Done when
- [ ] RLS test suite (every table: cross-branch, spoofed branch, soft-deleted, audit immutable) passes.
- [ ] Audit immutability test passes.
- [ ] Every table has RLS, soft delete columns (where deletable) and the audit trigger.

## Tests
| Type | What it proves |
| --- | --- |
| RLS (Vitest + local Supabase) | Scenarios 1–7 for every table |
| Unit | `withUser()` sets claims, branch, ip, role locally |

## Code map
| Path | What it is |
| --- | --- |
| `prisma/migrations/20261208160000_auth_core/migration.sql` | `staff_user`, `branch`, `user_branch_role`, `audit_log`; the `app` helper functions; RLS policies and grants; status and role guards; the generic `app.audit_row()` trigger; `app.list_users()`, `app.complete_my_setup()`, `app.record_audit_event()`; the `staffhub_app` login |
| `prisma/schema.prisma`, `prisma.config.ts` | Prisma mirrors the tables only. The command line uses `DIRECT_URL` |
| `src/lib/db/client.ts` | The app's Prisma client, as the `staffhub_app` login (`DATABASE_URL`). Only `with-user.ts` may import it (ESLint) |
| `src/lib/db/with-user.ts` | `withUser(context, run)`: sets the claims, branch and IP for one transaction, switches to `authenticated`, then runs the queries |
| `prisma/tests/auth_core.test.sql` | Database access tests, `npm run test:db` |

Not built yet: `src/lib/db/privileged.ts` (the worker's client, with the worker in M8), and every worker-data table.

## Impact if changed
Everything. Any change to helpers, the audit trigger, `withUser()` or grants needs `architect` + `db-rls-reviewer` and a full test run.

## Maintainer notes
`../../maintainer-guide/database-migrations.md` (to write in M2). Never edit an applied migration; add a new one.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-12-08 | Auth core migration, Prisma, `withUser()`, lint rules, database tests (auth plan step 4) | `feat/auth-schema` |
