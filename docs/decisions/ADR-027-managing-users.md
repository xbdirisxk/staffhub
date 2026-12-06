# ADR-027: Who manages users, resets two-step, and the three account states

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** F2, F3
- **Source:** Zak, in the auth planning thread (answers Q1 to Q4; answers G14, partly G15)

## Context
The spec said a Branch Manager manages users in their own branch, without saying which roles. Who resets a lost authenticator app (G14) and what happens to an HR user in several branches (G15) were open. The spec's `staff_user` had an `active` yes/no field, but the sign-up flow copied from CareHub needs to know who has not finished setting up.

## Decision
- Only an Admin invites, changes or deactivates a Branch Manager or an Admin.
- A Branch Manager manages HR users in their own branch: invite, edit, deactivate, reactivate, re-send the invitation and reset the authenticator app.
- A Branch Manager has exactly one branch. Only HR and Admin may hold more than one.
- A Branch Manager may deactivate an HR user who also works in another branch; the account is then off in every branch.
- Nobody manages their own account.
- `staff_user.status` has three values: `INVITED` (until two-step setup is finished), `ACTIVE`, `DEACTIVATED`. Only the user finishing setup moves `INVITED` to `ACTIVE`. Reactivating returns a user to `ACTIVE` if they had finished setup, otherwise `INVITED`.

## Why
Zak's answers. The three states come from CareHub, whose invitation and setup flow depends on them.

## Consequences
- `can('user.manage', …)` takes the target user's role and branches into account; RLS enforces the same rule a second time.
- A Branch Manager's change must leave the row as an HR user in the manager's own branch (RLS `with check`): they cannot change a role, add or move branches, or change an email address. Email changes are Admin only.
- `INVITED` to `ACTIVE` happens only through one security-definer function that the user calls for their own row at `aal2`, once their authenticator app works. Managers and Admins cannot set `ACTIVE` directly, except by reactivating.
- Every server action and every RLS helper also checks `staff_user.status = 'ACTIVE'`, so a deactivated user's token that is still valid gets nothing. Deactivating also signs the user's sessions out.
- The last active Admin cannot be deactivated or demoted.
- User-management events change Supabase Auth, not app tables, so they are audited explicitly: `USER_INVITED`, `INVITE_RESENT`, `MFA_RESET`, `USER_DEACTIVATED`, `USER_REACTIVATED`.
- Safeguards around a 2FA reset (identity check, telling the user) are G20.
- Who adds a second branch to an HR user is still open (G15); default: Admin only.
- The only Admin's own lost device stays a runbook procedure.
