# Threat model

## What we protect
Staff identity documents, Right to Work, DBS and health data (UK GDPR special category / criminal offence data), applicant data arriving through public links, equal opportunities answers, the audit trail CQC relies on, and branch separation.

## Threats and controls
| Threat | Control | Feature |
| --- | --- | --- |
| One branch sees another's data | Server-side branch checks + RLS on every table (two layers, ADR-001); RLS tests | F2, F3 |
| Staff exceed their role | `can()` on every action; role checks in RLS for sensitive tables | F3 |
| Guessing record ids (IDOR) | All lookups through `withUser()` inside branch scope | all |
| Stolen password | Mandatory TOTP, idle and absolute timeouts | F3 |
| Session or cookie tampering | Server verifies session; signed branch cookie re-checked each request | F3 |
| Cross-site request forgery | Next.js server action origin checks stay on | all |
| Link brute force or sharing | Long hashed tokens, DOB check, lockout, rate limits, short expiry, link-bound cookie | F10 |
| Link leaks through referrer or search | `no-referrer`, `noindex`, no third-party scripts | F10 |
| Malicious upload | Type by magic bytes, size limit, quarantine, ClamAV, no inline rendering, short signed URLs | F5, F9, F10 |
| Virus scanner down | Files stay `PENDING_SCAN` and unviewable (never fail open) — confirm in F9 | F9 |
| XSS | React escaping; nonce-based CSP; no `dangerouslySetInnerHTML` | F3, F13 |
| SQL injection | Prisma; raw SQL only as tagged templates | all |
| Leaks through logs, email or monitoring | No personal data in logs, emails, Sentry or URLs; scrubbing on | all |
| Leaked secrets | Secrets only in DO env; privileged DB URL only in the worker; the secret key in the worker and, for Auth admin calls only, the web app server (ADR-025). A leaked web-app key would also open Storage, so `admin.ts` exports named Auth functions only; Claude Code denied `.env` | F1, F9 |
| Unattended signed-in computer | 12 hour idle limit (ADR-026): accepted risk; staff lock their screens; sign out on shared computers | F3 |
| Tampering with evidence | Append-only audit log; insert-only agreements; signed copies cannot be replaced | F2, F11 |
| Pre-ticked or forged consent | Tick box never pre-ticked; server requires explicit answers; who/what/when/where stored | F10, F11 |
| Lost files or database | Daily DB backups (Supabase Pro, 7 days); weekly file backups to Spaces; tested restores | F9, F13 |
| Equal opportunities misuse | Separate table, never joined into profiles, aggregate only | F10 |
| Vulnerable dependency | Dependabot, `npm audit` in CI | F1 |
| AI providers seeing sensitive data | No AI in Phases 1–2; Phase 3 hides health, DBS, confidential data by default | F28 |

## Accepted or open risks
See `../open-questions.md`: C3 (transfers vs immutable rows), C8 (EU processors), G18 (`aal2` in RLS), OQ-12 (is a tick box enough).
