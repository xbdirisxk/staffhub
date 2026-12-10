# Glossary

Terms as used in the code and docs. Code names are in `code` style.

| Term | Meaning |
| --- | --- |
| Admin (`ADMIN`) | Role with access to every branch (one at a time, via the switcher), users, settings and transfers |
| Agreement (`agreement`) | Insert-only record that a person agreed to a wording or signed a document: who, what, when, where. Method `ONLINE_AGREEMENT` or `PAPER_SCANNED` (`E_SIGNATURE` reserved for Phase 3) |
| `aal2` | Supabase "authenticator assurance level 2": the user has passed two-step sign-in. Required on every protected route and action |
| Applicant | A person going through recruitment who has not passed Gate 2. Stored in the same `worker` table as staff |
| Audit log (`audit_log`) | Append-only table of every change and key event. Written by database triggers and explicit app events |
| Branch (`branch`) | One Primeway office. Each works as a separate system; no cross-branch views |
| Branch Manager (`BRANCH_MANAGER`) | Role assigned to one or more branches; manages the HR users of those branches |
| Branch switcher | Control that sets the current branch, stored server-side and re-checked on every request |
| `can()` | The one permission function in `src/lib/permissions.ts`. Never check `role ===` inline |
| Compliance status | `IN_PROGRESS`, `SHADOWING`, `INDEPENDENT`, `BLOCKED`, `LEAVER`. Worked out when read, never stored |
| CQC | Care Quality Commission, England's care regulator |
| Date rule | A rule that one date must be on or after another (e.g. offer ≥ interview). Shared Zod schema used by forms and server |
| DBS | Disclosure and Barring Service check. Only certificate details are stored in Phases 1–2, never a copy |
| DBS Adult First | A fast check against the adults' barred list while the full certificate is pending (OQ-02) |
| DBS Update Service | Subscription that lets an employer check an existing certificate is still current |
| DOB gate | Date-of-birth check that a link holder must pass before a link opens |
| DPA | Data processing agreement with a supplier that handles personal data |
| DPIA | Data protection impact assessment. Required before real data |
| Document type (`document_type`) | Admin-managed kind of document (passport, RTW share code…), with issue/expiry needs and Gate 2 flag |
| Employment status | `ACTIVE`, `INACTIVE`, `SUSPENDED`, `LEAVER`. Stored, separate from compliance status |
| Equal opportunities | Optional applicant answers, stored apart, never on the profile or in decisions |
| Gate 1 | "Approved for shadowing": pre-employment checks done |
| Gate 2 | "Approved for independent work": final sign-off. Cannot be overridden |
| HR (`HR`) | Role assigned to one or more branches; does recruitment |
| ICO | Information Commissioner's Office. Notified of qualifying breaches within 72 hours |
| Link session | Short cookie (`__Host-` prefixed) bound to one link after a DOB check |
| Locked (stage) | A stage whose hard dependency is not met |
| Locked (link) | A link after 5 wrong DOB attempts |
| Override | Recorded exception to a date rule, with a reason of at least 10 characters. Shows an "Overridden" badge |
| Pending review | Per-branch queue of submitted applications and scanned uploads waiting for staff approval |
| Privileged client | The raw Prisma client that bypasses RLS. Worker and scripts only |
| Quarantine | Private bucket where uploads wait for the virus scan |
| RLS | Postgres row-level security: the database's own check of who may see each row |
| RTW | Right to Work check |
| Secure link (`secure_link`) | Expiring tokenised link for one person and one purpose (`APPLICATION`, `DOCUMENT_REQUEST`) |
| Soft delete | Setting `deleted_at` and `deleted_by` instead of removing the row |
| Special category data | UK GDPR term for sensitive data such as health. DBS data is criminal offence data, treated as sensitive here |
| Stage | One of the 16 recruitment steps (`domain/stages-and-dependencies.md`) |
| Staff entry | Staff filling in an application for someone, `source = STAFF` |
| Transfer | Admin-only move of a worker to another branch, with a review flag |
| `withUser()` | Helper that runs each web-app query as the signed-in user inside a transaction, so RLS applies |
| Worker (`worker`) | The record for any applicant or carer. "Worker service" means the background job runner, not this table |
| Worker service | The background Node.js process: virus scan, link expiry, backups (F9) |
