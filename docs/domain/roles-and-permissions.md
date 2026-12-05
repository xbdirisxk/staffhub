# Roles and permissions

Source: AI spec §4 and §5; ADR-002. Code: `src/lib/permissions.ts` (`can(user, action, context)`), tests in `src/lib/permissions.test.ts` (every action × every role).

## Roles
Exactly three: `ADMIN`, `BRANCH_MANAGER`, `HR`. Roles are stored as data (`user_branch_role`). The schema must allow `RECRUITMENT` and `READ_ONLY` to be added later without migrating existing data, but those values do not exist now (not in the enum, policies or sessions). Unknown role → deny.

| Role | Branches |
| --- | --- |
| Admin | All branches; sees one at a time through the switcher. `user_branch_role.branch_id` is null |
| Branch Manager | Exactly one assigned branch |
| HR | One or more assigned branches |

## Action keys (Phase 1)
| Action key | ADMIN | BRANCH_MANAGER | HR |
| --- | --- | --- | --- |
| `branch.access` | all | assigned (one) | assigned (one or more) |
| `branch.create` | ✓ | ✗ | ✗ |
| `worker.read` / `worker.write` | ✓ | ✓ | ✓ |
| `stage.complete` | ✓ | ✓ | ✓ |
| `gate.approve` | ✓ | ✓ | ✓ |
| `daterule.override` | ✓ | ✓ | ✓ |
| `link.send` / `link.cancel` | ✓ | ✓ | ✓ |
| `agreement.record` (paper signature) | ✓ | ✓ | ✓ |
| `review.decide` (approve or reject uploads) | ✓ | ✓ | ✓ |
| `sensitive.read` (health, DBS, equal-opps aggregate) | ✓ | ✓ | ✓ |
| `user.manage` | all users except themselves | HR in own branch only | ✗ |
| `worker.transfer` | ✓ | ✗ | ✗ |
| `settings.manage` (courses, document types) | ✓ | ✗ | ✗ |
| `worker.history.read` | ✓ | ✓ | ✓ |
| `record.delete` (soft) | ✓ | ✓ | ✓ |

Extra rule from §10a: soft-deleting a **signed** document is Admin only (OQ-13).

**Reserved, do not implement:** Phase 2 `audit.search` (Admin), `bin.restore`, `bin.purge` (Admin), `export.csv`, `pdf.generate`. Phase 3 `signature.send`, `signature.cancel`.

**Not covered yet:** changing employment status (G12), assigning an HR user to an extra branch (G15), revoking a gate (G11).

## Managing users (ADR-027)
- Only an Admin invites, changes or deactivates a Branch Manager or another Admin.
- A Branch Manager invites and manages HR users in their own branch only: invite, edit, deactivate, reactivate, re-send the invitation and reset the authenticator app.
- A Branch Manager may deactivate an HR user who also works in another branch. The account is then off in every branch.
- A Branch Manager cannot change a role, branches or an email address; their change must leave an HR user in their own branch. Email changes are Admin only.
- Nobody manages their own account. This stops a person promoting themselves.
- The last active Admin cannot be deactivated or demoted.
- An Admin may reset anyone's authenticator app (except their own).
- A user account has three states: `INVITED` (until two-step setup is finished), `ACTIVE`, `DEACTIVATED`. A deactivated user's sign-in is blocked and the database gives them nothing.

## Every server action and route handler
1. Verify the session with Supabase on the server (`getUser` / `getClaims`); never trust the cookie payload alone.
2. Require `aal2`, and `staff_user.status = 'ACTIVE'` (ADR-027).
3. Resolve the current branch and confirm the user is assigned to it.
4. Call `can()`.
5. Validate input with Zod.
6. Do the database work inside `withUser()`.

## Branch rules
- Every branch-scoped table has `branch_id uuid not null`.
- The current branch lives server-side in the session (signed, http-only cookie) and is re-checked against assignments on every request.
- No cross-branch views, ever. An Admin switches branch to see another.
- Courses and document types: `branch_id null` = shared, otherwise branch-specific. Admin only.

## Privacy note (readable spec §4)
All three roles see health and DBS data because Primeway's recruiters are its HR staff. If recruiters who are not HR are hired, a Recruitment role without that access must be added **before** they get accounts. Sensitive data is in its own tables with its own policies so this needs only new policies.
