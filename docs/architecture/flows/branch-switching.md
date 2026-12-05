# Branch switching

Feature F3. Source: AI spec §5.

1. After sign-in, the current branch is the user's only branch, or one they choose if they have several (Admin: any).
2. The choice is stored server-side in a signed, http-only cookie.
3. Every request re-checks it against `user_branch_role`. If the assignment was removed, the request is refused and the user picks again.
4. `withUser()` sets `app.branch_id`; RLS shows only that branch.
5. There is no "all branches" view, even for Admin.

Edge cases: an assignment removed mid-session; a tampered cookie (signature fails → refused); a deactivated branch (behaviour not specified — ask in F4).
