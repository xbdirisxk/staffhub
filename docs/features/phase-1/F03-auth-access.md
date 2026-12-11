# F3: Auth and access

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | built, waiting for Zak's review (sign-in, user management, branch switcher, audit events, tests). Not built: the roles view, the CSP header, the action keys of later features | M3 | §4, §5, §13 | F2 | every screen |

## Purpose
Only invited, two-step-verified Primeway staff reach any data, each only in the branch they are working in, with the right role.

## Includes
- Invite-only accounts (Admin invites anyone; Branch Manager invites HR into a branch they manage, ADR-027); public sign-up disabled.
- Built by copying CareHub's auth and changing only what StaffHub needs: plan in the project thread "Plan porting CareHub auth to StaffHub".
- Set password (min 12, breached-password check if available), sign in, forced TOTP enrolment, `aal2` on every protected route.
- Idle timeout 12 hours (ADR-026); absolute session 12 h (OQ-11). Signed-out screen.
- Forgot / reset password (prototype screens).
- Branches, roles, `user_branch_role`; user management screens (users, user detail, roles view).
- Branch switcher; current branch in a signed http-only cookie, re-checked every request.
- `can()` with every Phase 1 action key; the action wrapper (session → aal2 → branch → can → Zod → withUser).
- Security headers on all routes (CSP with nonce, HSTS, frame-ancestors none, referrer policy, permissions policy) — may be finished in F13.
- Audit events `LOGIN`, `LOGIN_FAILED` (at most 20 an hour for one account, then one `LOGIN_FAILED_LIMIT`), `MFA_ENROLLED`, and for user management `USER_INVITED`, `INVITE_RESENT`, `MFA_RESET`, `USER_DEACTIVATED`, `USER_REACTIVATED` (ADR-027).

## Excludes
Creating branches screen and settings (F4). Account page beyond what sign-in needs.

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Invite / manage users | everyone except themselves | HR in the branches they manage | ✗ | `user.manage` |
| Switch branch | any | assigned | assigned | `branch.access` |
| Reset a user's 2FA | ✓ | HR in the branches they manage | ✗ | `user.manage` (ADR-027) |

## How it works
`../../architecture/flows/sign-in-and-2fa.md`, `../../architecture/flows/branch-switching.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Signed in but no TOTP yet | Forced to enrol; no page with data reachable | §13, M3 |
| 2 | Password correct, TOTP not entered | Session at aal1; every protected route and action refuses | §13 |
| 3 | HR in branch A opens a branch B worker URL | Refused (server and RLS) | M3 |
| 4 | Idle 12 hours | Signed out; signed-out screen; no promise of saved drafts | §13, C9 |
| 5 | Session older than the absolute limit | Signed out even if active | §13, OQ-11 |
| 6 | Invite link used twice or late | As CareHub: the link works once and lasts 24 hours; afterwards the person sees "this link has expired" and a manager resends it | built as CareHub; confirm |
| 7 | Branch Manager tries to invite into another branch | Refused by `can()` | §4 |
| 8 | Branch Manager tries to invite an Admin or a Branch Manager | Refused by `can()` and RLS; only an Admin may (ADR-027) | ADR-027 |
| 9 | User's branch assignment removed mid-session | The saved choice is ignored on the next request and the person falls back to their first remaining branch | §5 |
| 10 | Tampered branch cookie | Signature fails; the choice is ignored | §5 |
| 11 | Lost authenticator device | Admin resets anyone's; a Branch Manager resets HR in their own branch. The only Admin's own device: runbook | §13, ADR-027 |
| 12 | HR or a Branch Manager needs another branch | Only an Admin assigns it (G15). A Branch Manager may deactivate a multi-branch HR user, which turns the account off in every branch (ADR-027) | G15, ADR-027 |
| 15 | Branch switched off | Its HR users and Branch Managers get nothing from it; other branches are unaffected; an Admin switches it back on (`roles-and-permissions.md`) | Zak, 2026-12-10 |
| 13 | Deactivated user with a live session | Sign-in blocked; the database gives them nothing from the next request (status `DEACTIVATED`) | ADR-027 |
| 14 | Invitation and reset emails | Sent by Supabase Auth through Resend (SMTP) | ADR-028 |

## Data and RLS
`staff_user` (status `INVITED`/`ACTIVE`/`DEACTIVATED`), `user_branch_role`, `branch`. Users see their own rows; Branch Managers the users of the branches they manage; Admin all.

## Security and privacy
Server-side session verification (`getUser`/`getClaims`), never the cookie payload alone. No user enumeration on sign-in or reset (assumption: confirm). Server action origin checks stay on. Rate limiting on sign-in is provided by Supabase Auth only, and there is no lock on an account after repeated wrong passwords or codes: G28, to settle before real staff use the system. A two-step reset signs the person out everywhere. On the live system an invitation is refused unless `INVITE_EMAIL_DOMAINS` is set.

## Risks to confirm
G28 limits on guessing a password or code · C9 drafts on sign-out · G24 taking a person out of a branch · G20 2FA reset safeguards · G25 what an edit may change · scenario 6 above.

## Human review checkpoints
- **Plan:** list of auth settings to change in Supabase; the action wrapper design; how the branch cookie is signed.
- **UI:** every access screen in the prototype's Access flow, all states.
- **Server:** Claude explains how `aal2` is checked and why the cookie isn't trusted; read the `can()` tests.
- **Connect / before merge:** try scenarios 1–3 yourself in the browser; `security-reviewer` verdict.

## Done when
- [x] E2E: a user without MFA cannot reach any page (`sign-in.spec.ts`).
- [ ] E2E: HR in branch A cannot open a branch B worker by URL. There are no workers yet (F5). Until then: the database tests prove a person reads nothing of another branch, and `branches.spec.ts` proves the switcher offers only a person's own branches.
- [x] `can()` tested for every key built so far × role (`permissions.test.ts`).
- [x] Idle timeout and absolute session enforced (idle: the app, tested in `idle-clock.test.ts`; absolute: Supabase Auth setting).

## Tests
| Type | What it proves |
| --- | --- |
| Unit | `can()` matrix; session-age rules |
| RLS | user tables per role; a Branch Manager cannot give a role other than HR, add another branch, change an email or edit their own row; nobody sets `ACTIVE` directly; a deactivated user's token gets nothing |
| Lint | importing `src/lib/supabase/admin.ts` outside `src/features/users/actions/` fails |
| E2E | scenarios 1, 2, 7, 8, 11, 15; invitation to first sign-in; password reset; inviting, deactivating and reactivating; an HR user refused the users and branches pages; the audit entries for sign-in events |

## Code map
| Path | What it is |
| --- | --- |
| `src/features/auth/constants.ts` | Password length 12, idle sign-out 720 minutes (ADR-026), reset link 30 minutes, invitation 24 hours |
| `src/features/auth/access-rules.ts` | `decideAccess(pathname, level)`: which addresses a signed-out, password-only or fully signed-in person may open. Everything not listed as public is refused |
| `src/features/auth/session-user.ts` | Reads the signed session token: `aal2` means the two-step code was accepted |
| `src/features/auth/idle-clock.ts`, `link-age.ts`, `qr-code.ts`, `error-messages.ts`, `schema.ts` | Pure rules and the Zod schemas for the sign-in forms, each with tests beside it |
| `src/features/auth/data.ts` | `getSignedInUser()` and `getFullySignedInUser()`: every page, route handler and action calls the second one |
| `src/features/auth/user-context.ts` | `getUserContext(user, branchId)`: what `withUser()` needs to run a query as that person |
| `src/features/auth/actions/` | One server action per file: sign in, verify the two-step code, start and finish two-step setup, accept an invitation, ask for and finish a password reset, confirm an emailed link, sign out |
| `src/features/auth/sign-in-events.ts` | Writes `LOGIN`, `LOGIN_FAILED` and `MFA_ENROLLED` to the audit log. A failure to write never blocks a sign-in |
| `src/features/auth/components/`, `hooks.ts` | The sign-in, two-step, invitation and password screens |
| `src/app/(auth)/` | The routes for those screens (thin pages) |
| `src/app/api/auth/me/route.ts` | Who is signed in, with role and branches, for the screens |
| `src/proxy.ts`, `src/lib/supabase/proxy.ts` | Runs on every request: refreshes the session cookies, then applies the access rules. Only the first check |
| `src/lib/supabase/server.ts` | Supabase client for the server, used for `supabase.auth.*` only |
| `src/lib/supabase/admin.ts` | The only file that reads `SUPABASE_SECRET_KEY` (ADR-025). Exports named Auth admin functions, never the client. ESLint lets only `src/features/users/actions/` import it |
| `src/lib/permissions.ts` | `can()`: `branch.access`, `branch.create`, `user.manage`. The only place a role is compared |
| `src/lib/db/with-user.ts` | `withUser()` runs a query as the signed-in person; `withNoUser()` runs the one query allowed before anyone is signed in (a wrong password) |
| `src/features/users/roles.ts`, `schema.ts`, `role-details.ts`, `format.ts`, `invite-emails.ts`, `error-messages.ts` | Pure rules, wording and Zod schemas for user management, each with tests |
| `src/features/users/data.ts` | Reads through `withUser()`: my profile, the users I may see, one user, and the database's own answer to "may I manage this person?" |
| `src/features/users/actions/` | Invite, resend the invitation, deactivate, reactivate, reset two-step, edit (name; an Admin adds a branch). Each: signed in with two-step → `can()` → the database's own rule → Supabase Auth → our rows and the audit entry |
| `src/features/users/components/`, `hooks.ts` | Users list, user page, invite panel |
| `src/app/(app)/users/`, `src/app/api/users/route.ts` | Routes for the users screens and their data |
| `src/features/audit/record-audit-event.ts` | Calls the database functions that write an audit entry |
| `src/features/branches/branch-cookie.ts`, `current-branch.ts`, `actions/choose-branch.ts`, `components/branch-switcher.tsx` | The branch a person is working in (see `architecture/flows/branch-switching.md`) |
| `src/features/shell/` | The frame around every signed-in page: side menu (`nav-items.ts` decides who sees which entry), top bar, `permission-gate.tsx` |
| `prisma/migrations/20261208160000_auth_core/`, `20261211120000_auth_events/` | Tables, access rules and functions (see `architecture/rls-matrix.md`) |
| `prisma/tests/auth_core.test.sql`, `auth_events.test.sql` | Database access tests (`npm run test:db`) |
| `tests/e2e/sign-in.spec.ts`, `users.spec.ts`, `branches.spec.ts` | Browser tests (`npm run test:e2e`) |
| `supabase/config.toml` `[auth]`, `supabase/templates/` | Auth settings and the invitation and reset emails |

## Impact if changed
`can()` and the action wrapper are shared foundations: every feature. Changing the branch cookie affects `withUser()`.

## Maintainer notes
Support runbook: reset 2FA, re-send invite, deactivate a user.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-12-11 | Sign-in screens, user management, `can()`, branch switcher, app shell, sign-in audit events, Playwright tests (plan steps 5 to 7) | `feat/auth-sign-in` |
| 2026-12-10 | Database: tables, access rules, `withUser()` (plan step 4); several branches per Branch Manager; switched-off branches | `feat/auth-schema` |
| 2026-12-08 | Pure auth rules, proxy, Supabase Auth clients, `admin.ts` with its lint rule, auth settings and email templates (plan steps 2 and 3) | `feat/auth-rules-supabase` |
| 2026-12-05 | Idle 12 hours; user management rules, 2FA resets, three account states; Resend for auth emails (ADR-026, ADR-027, ADR-028) | docs PR |
