# Security and privacy

Full rules: AI spec §7, §9, §10, §10a, §13 and `CLAUDE.md`. The `security-reviewer` agent and the security-guidance plugin check against these.

| Doc | Contents |
| --- | --- |
| `threat-model.md` | What we protect, the threats and the control for each |
| `data-protection.md` | UK GDPR: data held, lawful basis, DPIA, retention, processors, breaches |
| `pr-checklist.md` | Security checks for every pull request |
| `go-live-checklist.md` | Everything that must be true before real data (F13) |

## Non-negotiable rules (short form)
- Every server action and route: session verified on the server, `aal2`, branch re-checked, `can()`, Zod.
- The browser never talks to the database or storage. Data API off for app tables; `anon` has nothing.
- RLS on every table; no delete grant; sensitive tables have their own policies.
- Audit log append-only, enforced in the database.
- Secure links: 32+ random bytes, hashed, DOB check, lockout after 5, rate limits, expiry, `__Host-` cookie, no third-party scripts, no referrer, noindex, privacy notice first.
- No personal data in logs, email bodies, Sentry or URLs. Synthetic data only outside production.
- Secrets only in DigitalOcean settings. Privileged DB URL only in the worker. The secret key in the worker, and in the web app for Supabase Auth admin calls only (ADR-025).
- Production data and backups in London. Primeway owns every account, the domain, the repo and the data.
- If anyone notices a security or privacy problem, even outside the current task, say so straight away.
