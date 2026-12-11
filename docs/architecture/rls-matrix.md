# Database access and RLS matrix

**Draft from AI spec §7 and ADR-001.** The data-design session completes the matrix for every table, and `db-rls-reviewer` checks it.

## Why two layers
Prisma normally connects as a privileged role, which skips RLS. If the app only relied on `where branch_id = …` in code, one missed filter would leak another branch's staff health and DBS data. So the web app runs every query as the signed-in user, and Postgres checks each row itself.

## `withUser(ctx, fn)`
In `src/lib/db/with-user.ts`. The Prisma client it uses is in `src/lib/db/client.ts` and connects as the login `staffhub_app`, which has no rights of its own and can only become `authenticated`. ESLint lets only `with-user.ts` import that client. One transaction per request:
1. `set_config('request.jwt.claims', <verified claims>, true)`
2. `set_config('app.branch_id', <current branch>, true)`
3. `set_config('app.client_ip', <validated ip>, true)`
4. `set local role authenticated`
5. run the queries.

All `set_config` calls are transaction-local (`true`) so nothing leaks between pooled connections. Claims come only from server-verified Supabase auth.

- The raw client lives only in `src/lib/db/privileged.ts`, imported only by `worker/` and scripts. ESLint `no-restricted-imports` blocks it elsewhere (M1 "done when").
- App connection: Supabase pooler (transaction mode, `pgbouncer=true`). Migrations: direct connection.
- Policies, grants, helper functions, triggers and views are hand-written SQL migrations. Prisma mirrors tables only. Home of the SQL: C5.
- Data API off for app tables (or tables in schema `app` not exposed). Revoke all from `anon`. Grant `authenticated` only what it needs. **No `delete` grant** to `authenticated` anywhere.

## Helper functions
`security definer`, `stable`, `search_path` pinned:
| Function | Returns |
| --- | --- |
| `app.current_user_id()` | `auth.uid()` |
| `app.current_branch_id()` | `current_setting('app.branch_id', true)::uuid` |
| `app.has_branch_access(b uuid)` | user is ADMIN, or assigned to `b` while `b` is switched on and not deleted |
| `app.manages_branch(b uuid)` | user is a Branch Manager of `b`, and `b` is switched on and not deleted |
| `app.is_branch_manager()` | user manages at least one such branch |
| `app.has_any_role(u uuid)` | person `u` holds a role row; used so an inviter's sight of an invitee ends once they have a role |
| `app.has_role(r text[])` | user has one of the roles |

Functions the app calls instead of writing to a table (`security definer`, each checks who is asking):
| Function | What it does | Who may |
| --- | --- | --- |
| `app.complete_my_setup()` | Marks the caller's own account `ACTIVE` after their first two-step setup | the person themselves |
| `app.list_users()` | The users the caller may see, with role, branches, two-step state and last sign-in | Admin: all; Branch Manager: their branches |
| `app.record_audit_event(...)` | Writes a user-management event (`USER_INVITED`, `MFA_RESET` …) | Admin; a Branch Manager for a person and branch they manage |
| `app.staff_email_exists(text)` | Whether an email already has an account, before an invitation is sent | Admin, Branch Manager (others always get "no") |
| `app.mark_invite_resent(uuid)` | Restarts the invitation clock of an invited person | whoever may manage that person |
| `app.record_sign_in_event(text)` | Writes `LOGIN`, `LOGIN_FAILED` (wrong code) or `MFA_ENROLLED` about the caller | `LOGIN`: an active person at `aal2`. `MFA_ENROLLED`: the same, with a verified app. `LOGIN_FAILED`: a person who has typed their password and is not deactivated |
| `app.record_failed_sign_in(text)` | Writes `LOGIN_FAILED` for a wrong password. Called with nobody signed in (`withNoUser()`); stores nothing for an unknown email and never the email itself. Refused inside a signed-in session | the app, before sign-in |
| `app.end_sessions_of(uuid)` | Deletes a person's Supabase sessions, so every browser of theirs is signed out. Used by a two-step reset | whoever may manage that person |

Failed sign-ins are capped at 20 an hour for one account, wrong passwords and wrong codes counted separately; the 20th is followed by one `LOGIN_FAILED_LIMIT` entry. `app.log_failed_sign_in` does the counting and can be run by nobody directly.

Every helper also checks `aal2` in the claims, that the person has a `staff_user` row and that the account is active (G18, answered: yes, as CareHub).

## Standard branch policy
select / update: `branch_id = app.current_branch_id() and app.has_branch_access(branch_id) and deleted_at is null`. Insert `with check` the same. The first part stops reading another branch even with access; the second stops a spoofed `app.branch_id`.

## Matrix (draft)
S = select, I = insert, U = update. "branch" = standard policy. All three roles get the same rows today except where noted.

| Table | ADMIN | BRANCH_MANAGER | HR | Notes |
| --- | --- | --- | --- | --- |
| `branch` | S I U | S (own) | S (assigned) | create = Admin only |
| `staff_user`, `user_branch_role` | S (all); I U (all but own row) | S (branches they manage); I U (HR in the branches they manage, not own row; `with check` keeps role HR and one of the manager's branches; no email change) | S (own row) | `user.manage` (ADR-027) |
| `worker` and child record tables | S I U (branch) | S I U (branch) | S I U (branch) | standard policy |
| `dbs_record`, `health_declaration`, `equal_opportunities` | branch + `has_role` | branch + `has_role` | branch + `has_role` | own policies so a Recruitment role can be excluded later; equal-opps never joined into profile reads |
| `document_type`, `training_course` | S I U | S | S | shared (null branch) or own branch; `settings.manage` |
| `document` | S I U (branch) | S I U (branch) | S I U (branch) | file fields of signed copies not updatable |
| `agreement` | S I | S I | S I | **insert-only**: no update, no delete |
| `gate_approval`, `date_override` | S I | S I | S I | update only for revoke (G11) |
| `secure_link`, `link_attempt` | branch | branch | branch | link pages reach these through server code, not as a staff user (see `flows/applicant-link.md`) |
| `worker_transfer` | S I U | S U (review) | S U (review) | insert Admin only |
| `notification` | own + branch-wide | own + branch-wide | own + branch-wide | |
| `audit_log` | S (via history) | S (via history) | S (via history) | no I/U/D for anyone; insert only through the security-definer trigger |

## Tests (Vitest against local Supabase)
For **every** table: (a) a user in branch A cannot read or write branch B; (b) an unassigned branch is denied even if `app.branch_id` is spoofed; (c) soft-deleted rows are invisible; (d) `authenticated` cannot update or delete `audit_log`. Plus: forbidden operations fail; sensitive tables per role; insert-only tables refuse update.

## Open
C3 (transfers vs insert-only rows), C5 (migrations home), G18 (`aal2`), how link pages are served without a staff identity (decide in the architecture session; spec §10 says the link session may only read and write its own draft and uploads).
