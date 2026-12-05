# F3: Auth and access

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M3 | §4, §5, §13 | F2 | every screen |

## Purpose
Only invited, two-step-verified Primeway staff reach any data, each only in the branch they are working in, with the right role.

## Includes
- Invite-only accounts (Admin invites anyone; Branch Manager invites for own branch); public sign-up disabled.
- Set password (min 12, breached-password check if available), sign in, forced TOTP enrolment, `aal2` on every protected route.
- Idle timeout 30 min; absolute session 12 h (OQ-11). Signed-out screen.
- Forgot / reset password (prototype screens).
- Branches, roles, `user_branch_role`; user management screens (users, user detail, roles view).
- Branch switcher; current branch in a signed http-only cookie, re-checked every request.
- `can()` with every Phase 1 action key; the action wrapper (session → aal2 → branch → can → Zod → withUser).
- Security headers on all routes (CSP with nonce, HSTS, frame-ancestors none, referrer policy, permissions policy) — may be finished in F13.
- Audit events `LOGIN`, `LOGIN_FAILED`, `MFA_ENROLLED`.

## Excludes
Creating branches screen and settings (F4). Account page beyond what sign-in needs.

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Invite / manage users | all branches | own branch | ✗ | `user.manage` |
| Switch branch | any | – (one) | assigned | `branch.access` |
| Reset a user's 2FA | ✓ | G14 | ✗ | not defined (G14) |

## How it works
`../../architecture/flows/sign-in-and-2fa.md`, `../../architecture/flows/branch-switching.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Signed in but no TOTP yet | Forced to enrol; no page with data reachable | §13, M3 |
| 2 | Password correct, TOTP not entered | Session at aal1; every protected route and action refuses | §13 |
| 3 | HR in branch A opens a branch B worker URL | Refused (server and RLS) | M3 |
| 4 | Idle 30 minutes | Signed out; signed-out screen; no promise of saved drafts | §13, C9 |
| 5 | Session older than the absolute limit | Signed out even if active | §13, OQ-11 |
| 6 | Invite link used twice or late | Not specified (CareHub used once / 24 h) — ask | gap |
| 7 | Branch Manager tries to invite into another branch | Refused by `can()` | §4 |
| 8 | Branch Manager tries to create an Admin | Not specified — ask | gap |
| 9 | User's branch assignment removed mid-session | Next request refused; pick a branch again | §5 |
| 10 | Tampered branch cookie | Signature fails; refused | §5 |
| 11 | Lost authenticator device | Admin resets; who else, and the only Admin's case: G14 | §13, G14 |
| 12 | HR needs a second branch | Who assigns it: G15 | G15 |
| 13 | Deactivated user with a live session | Not specified — ask (expected: refused on next request) | gap |
| 14 | Invitation email with no provider decided | Dev mail catcher only | OQ-06, G19 |

## Data and RLS
`staff_user`, `user_branch_role`, `branch`. Users see their own rows; managers their branch; Admin all.

## Security and privacy
Server-side session verification (`getUser`/`getClaims`), never the cookie payload alone. No user enumeration on sign-in or reset (assumption: confirm). Server action origin checks stay on. Rate limiting on sign-in is provided by Supabase Auth (check settings).

## Risks to confirm
OQ-06 email provider · OQ-11 session length · C9 drafts on sign-out · G14 2FA resets · G15 multi-branch HR · G19 invites need email · gaps 6, 8, 13 above.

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
| RLS | user tables per role |
| E2E | scenarios 1–4 |

## Code map
To fill in.

## Impact if changed
`can()` and the action wrapper are shared foundations: every feature. Changing the branch cookie affects `withUser()`.

## Maintainer notes
Support runbook: reset 2FA, re-send invite, deactivate a user.

## Change log
| Date | Change | PR |
| --- | --- | --- |
