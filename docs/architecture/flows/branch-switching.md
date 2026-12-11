# Branch switching

Feature F3. Source: AI spec §5.

1. After sign-in, an HR user or a Branch Manager works in their first branch by name until they choose another from the list in the top bar. An Admin has no branch until they choose one.
2. The choice is stored in an http-only cookie that the server stamps with a keyed signature (HMAC-SHA256 with `BRANCH_COOKIE_SECRET`) over the branch id and the person's id, so it cannot be changed or passed to another person. Signing out removes it.
3. Every request re-checks it against the person's branches (`can(person, "branch.access")`). A choice that no longer holds is ignored and the person falls back to step 1. The database checks again on every query.
4. `withUser()` sets `app.branch_id`; RLS shows only that branch.
5. There is no "all branches" view, even for Admin.

Edge cases: an assignment removed mid-session; a tampered cookie (signature fails → refused); a switched-off branch (it drops out of the list and of the person's branches; see `domain/roles-and-permissions.md`).

Code: `src/features/branches/branch-cookie.ts`, `current-branch.ts`, `actions/choose-branch.ts`, `components/branch-switcher.tsx`.
