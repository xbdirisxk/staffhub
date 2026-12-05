# Security checklist for every pull request

Run `security-reviewer` before every PR and paste its verdict into the PR template.

- [ ] Every new server action or route handler: session on the server, `aal2`, branch check, `can()`, Zod, `withUser()`.
- [ ] No import of the privileged client outside `worker/` and scripts.
- [ ] Any id from a URL, form or query is read inside branch scope.
- [ ] New tables: RLS, branch policy, sensitive policy if needed, no delete grant, audit trigger, soft delete, RLS tests.
- [ ] No personal data or tokens in logs, errors, Sentry, emails or URLs.
- [ ] Uploads: magic bytes, size, quarantine, no view before scan, signed URL ≤ 60 s, audited.
- [ ] Agreements: nothing pre-ticked, no default dropdown, server rejects without both, insert-only.
- [ ] No `NEXT_PUBLIC_` secret; no `.env`, keys or real data in the diff.
- [ ] No `dangerouslySetInnerHTML`; no third-party scripts; CSP not weakened.
- [ ] Raw SQL only as tagged templates.
- [ ] New dependency justified, inside the fixed stack, and audited.
