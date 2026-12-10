# F3: Auth and access

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | in progress (rules and Supabase connection built; database, screens and user management not yet) | M3 | §4, §5, §13 | F2 | every screen |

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
- Audit events `LOGIN`, `LOGIN_FAILED`, `MFA_ENROLLED`, and for user management `USER_INVITED`, `INVITE_RESENT`, `MFA_RESET`, `USER_DEACTIVATED`, `USER_REACTIVATED` (ADR-027).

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
| 6 | Invite link used twice or late | Not specified (CareHub used once / 24 h) — ask | gap |
| 7 | Branch Manager tries to invite into another branch | Refused by `can()` | §4 |
| 8 | Branch Manager tries to invite an Admin or a Branch Manager | Refused by `can()` and RLS; only an Admin may (ADR-027) | ADR-027 |
| 9 | User's branch assignment removed mid-session | Next request refused; pick a branch again | §5 |
| 10 | Tampered branch cookie | Signature fails; refused | §5 |
| 11 | Lost authenticator device | Admin resets anyone's; a Branch Manager resets HR in their own branch. The only Admin's own device: runbook | §13, ADR-027 |
| 12 | HR or a Branch Manager needs another branch | Only an Admin assigns it (G15). A Branch Manager may deactivate a multi-branch HR user, which turns the account off in every branch (ADR-027) | G15, ADR-027 |
| 15 | Branch switched off | Its HR users and Branch Managers get nothing from it; other branches are unaffected; an Admin switches it back on (`roles-and-permissions.md`) | Zak, 2026-12-10 |
| 13 | Deactivated user with a live session | Sign-in blocked; the database gives them nothing from the next request (status `DEACTIVATED`) | ADR-027 |
| 14 | Invitation and reset emails | Sent by Supabase Auth through Resend (SMTP) | ADR-028 |

## Data and RLS
`staff_user` (status `INVITED`/`ACTIVE`/`DEACTIVATED`), `user_branch_role`, `branch`. Users see their own rows; Branch Managers the users of the branches they manage; Admin all.

## Security and privacy
Server-side session verification (`getUser`/`getClaims`), never the cookie payload alone. No user enumeration on sign-in or reset (assumption: confirm). Server action origin checks stay on. Rate limiting on sign-in is provided by Supabase Auth (check settings).

## Risks to confirm
OQ-11 session length · C9 drafts on sign-out · G24 taking a person out of a branch · G20 2FA reset safeguards · gap 6 above.

## Human review checkpoints
- **Plan:** list of auth settings to change in Supabase; the action wrapper design; how the branch cookie is signed.
- **UI:** every access screen in the prototype's Access flow, all states.
- **Server:** Claude explains how `aal2` is checked and why the cookie isn't trusted; read the `can()` tests.
- **Connect / before merge:** try scenarios 1–3 yourself in the browser; `security-reviewer` verdict.

## Done when
- [ ] E2E: a user without MFA cannot reach any page.
- [ ] E2E: HR in branch A cannot open a branch B worker by URL.
- [ ] `can()` tested for every key × role.
- [ ] Idle timeout and absolute session enforced.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | `can()` matrix; session-age rules |
| RLS | user tables per role; a Branch Manager cannot give a role other than HR, add another branch, change an email or edit their own row; nobody sets `ACTIVE` directly; a deactivated user's token gets nothing |
| Lint | importing `src/lib/supabase/admin.ts` outside `src/features/users/actions/` fails |
| E2E | scenarios 1–4 |

## Code map
Built so far (plan steps 2 and 3). Nothing here reads or writes an app table.

| Path | What it is |
| --- | --- |
| `src/features/auth/constants.ts` | Password length 12, idle sign-out 720 minutes (ADR-026), reset link 30 minutes, invitation 24 hours |
| `src/features/auth/access-rules.ts` | `decideAccess(pathname, level)`: which addresses a signed-out, password-only or fully signed-in person may open. Everything not listed as public is refused |
| `src/features/auth/session-user.ts` | Reads the signed session token: `aal2` means the two-step code was accepted |
| `src/features/auth/idle-clock.ts`, `link-age.ts`, `qr-code.ts`, `error-messages.ts`, `schema.ts` | Pure rules and the Zod schemas for the sign-in forms, each with tests beside it |
| `src/features/auth/data.ts` | `getSignedInUser()` and `getFullySignedInUser()`: every page, route handler and action calls the second one |
| `src/proxy.ts`, `src/lib/supabase/proxy.ts` | Runs on every request: refreshes the session cookies, then applies the access rules. Only the first check |
| `src/lib/supabase/server.ts` | Supabase client for the server, used for `supabase.auth.*` only |
| `src/lib/supabase/admin.ts` | The only file that reads `SUPABASE_SECRET_KEY` (ADR-025). Exports named Auth admin functions, never the client. ESLint lets only `src/features/users/actions/` import it |
| `src/app/(auth)/sign-in/page.tsx` | Placeholder until the sign-in screen is built |
| `supabase/config.toml` `[auth]` | Auth settings, sent with `npx supabase config push` after Zak sees the diff |
| `supabase/templates/` | Invitation and password reset emails |
| `.env.example` | Variable names only |

## Impact if changed
`can()` and the action wrapper are shared foundations: every feature. Changing the branch cookie affects `withUser()`.

## Maintainer notes
Support runbook: reset 2FA, re-send invite, deactivate a user.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-12-08 | Pure auth rules, proxy, Supabase Auth clients, `admin.ts` with its lint rule, auth settings and email templates (plan steps 2 and 3) | `feat/auth-rules-supabase` |
| 2026-12-05 | Idle 12 hours; user management rules, 2FA resets, three account states; Resend for auth emails (ADR-026, ADR-027, ADR-028) | docs PR |
