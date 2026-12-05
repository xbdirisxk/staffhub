# Primeway StaffHub — project context

> Received from Zak on 2026-12-01. Kept unchanged except that the timeline line was removed (the docs hold no timelines or estimates). The AI spec wins where they differ. The decisions in section 5 are ADR-001 to ADR-021, and the open items in section 8 are OQ-01 to OQ-13 in `../open-questions.md`.

Everything agreed about the project as of 1 Dec 2026. Kept as received; the docs in `docs/` are built from it.

**Source of truth for behaviour:** `docs/specs/staffhub-spec-v3-ai.md`. If this file, the prototype and the spec disagree, the spec wins.

## 1. What we are building
- **Primeway StaffHub:** a staff recruitment and compliance web app for Primeway Care, a UK domiciliary care company with several branches (North London, East London and Hertfordshire are used in the samples).
- **Purpose:** keep every carer ready for a CQC inspection (Regulations 18 and 19). No one works until they are fully checked, and every check holds evidence of who did it, when, and the document.
- **For:** Primeway office staff. Applicants and workers never log in; they use secure, expiring links.
- **Separate from CareHub**, Primeway's existing client system.
- **Data:** special category data under UK GDPR (health, DBS, Right to Work, identity documents).
- **Builder:** Zak Osman, solo, with Claude Code. He must understand and be able to explain every change.

## 2. Tech stack (fixed)
| Concern | Choice |
| --- | --- |
| Language | TypeScript (strict) |
| Web app and server | Next.js App Router (server components, server actions) on DigitalOcean App Platform, London |
| Database access | Prisma, only through `withUser()` (see decision 5) |
| Database | Supabase Postgres, London (eu-west-2), Pro plan |
| Auth | Supabase Auth with `@supabase/ssr` cookie sessions; mandatory TOTP two-factor |
| Files | Supabase Storage, private buckets: `quarantine` and `documents` |
| Background worker | Node.js worker on DigitalOcean App Platform with pg-boss (Postgres queue) and ClamAV |
| File backup | DigitalOcean Spaces, London, private bucket |
| Email | Provider with UK/EU processing and a DPA (to confirm), behind a `lib/email` interface |
| UI | Tailwind CSS, shadcn/ui, tokens from the prototype (blue accent #2462C8) |
| Forms and validation | React Hook Form and Zod; schemas shared by forms and server |
| Tables | TanStack Table |
| PDFs | pdf-lib (Phase 2 generated PDFs; Phase 3 signature stamping) |
| Tests | Vitest (domain rules, permissions, RLS), Playwright (end-to-end) |
| Monitoring | Sentry, EU region, personal data scrubbed |
| Not used | Drizzle, AWS, analytics or any third-party scripts, new languages or frameworks. (React Query and Vercel were on this list; from 2026-12-05 React Query is allowed (ADR-024) and Vercel hosts the app until the move to DigitalOcean (ADR-029)) |

## 3. Phases
**Phase 1 — Foundation and recruitment (beta in one pilot branch, real data).** All security, the schema and RLS are complete in this phase.
- Project setup, design system, Sentry, CI with tests
- Schema, RLS on every table, soft delete columns, audit triggers
- Auth: login, mandatory 2FA, idle timeout, invites; branches, 3 roles, branch switcher
- Worker profile, document types (Admin-managed), staff document uploads
- 16 stages with hard dependencies, stage colours and target times; date rules with override
- Simple induction, training, shadowing and competency records (stage evidence)
- Gate 1 and Gate 2 with "Why blocked?"; compliance status calculated on read
- Application link and manual document request link, full link security, Pending review queue, email
- Online agreement (tick box and dropdown) and scanned paper signatures
- Background worker: virus scanning, link expiry, weekly file backup
- Worker history tab (from the audit log), basic dashboard and search, Admin-only transfers
- Before real data: DPIA, applicant privacy notice, retention periods agreed

**Phase 2 — Ongoing compliance (after beta hiring)**
- Renewals and expiry reminders with automatic document request links; training matrix
- Supervisions, appraisals, spot checks, medication observations
- Confidential HR notes; leavers
- CQC worker file with one-click PDF, and other generated PDFs
- Audit log search screen, overrides report, full dashboard tiles, CSV exports
- Bin screen, restore, automatic removal after 30 days
- Three fixed templates (offer letter, contract, reference request), printed for paper signature
- Migration of existing staff (scope to confirm)

**Phase 3 — After completion**
- AI: MCP connector, in-app assistant, scheduled AI tasks (design reviewed again before building; health, DBS and confidential data hidden from AI by default)
- Smart date reading from uploads
- DBS certificate scan with automatic deletion after Gate 2
- Built-in e-signatures (the paper route stays permanently)
- SMS fallback; daily manager summary email
- Template editor; settings screens for link expiry, lockout limit and reminder periods

## 4. Feature map and dependencies
| # | Feature | Phase | Depends on |
| --- | --- | --- | --- |
| F1 | Project setup and tooling | 1 | – |
| F2 | Data and security core (schema base, RLS, `withUser()`, audit, soft delete) | 1 | F1 |
| F3 | Auth and access (login, 2FA, sessions, roles, branches, switcher, users) | 1 | F2 |
| F4 | Settings (branches, document types, training courses) | 1 | F3 |
| F5 | Worker profile and documents | 1 | F3, F4, F9 |
| F6 | Recruitment pipeline (16 stages, dependencies, date rules, overrides) | 1 | F5 |
| F7 | Induction, training, shadowing, competency records | 1 | F4, F5 |
| F8 | Gates and compliance status | 1 | F6, F7 |
| F9 | Background worker (queue, virus scan, link expiry, backups) | 1 | F2 |
| F10 | Applicant links, application form, Pending review, email | 1 | F5, F6, F9 |
| F11 | Agreements and paper signatures | 1 | F5, F10 |
| F12 | Dashboard, search, worker history, transfers | 1 | F2, F8 |
| F13 | Hardening and beta launch | 1 | F1–F12 |
| F14 | Renewals and reminders | 2 | F8, F9, F10 |
| F15 | Training matrix | 2 | F7 |
| F16 | Supervisions, appraisals, spot checks | 2 | F5 |
| F17 | Confidential notes and leavers | 2 | F5 |
| F18 | CQC worker file with one-click PDF | 2 | F6, F7, F8, F11 |
| F19 | Audit search, reports, CSV exports | 2 | F2, F12 |
| F20 | Bin screen, restore, 30-day removal | 2 | F2, F9 |
| F21 | Three fixed templates | 2 | F5 |
| F22 | Staff data migration | 2 | F5–F8 |
| F23 | Smart date reading | 3 | F5, F10 |
| F24 | DBS scan with auto-deletion | 3 | F8, F9 |
| F25 | SMS and daily summary | 3 | F9, F10 |
| F26 | Template editor and settings screens | 3 | F21 |
| F27 | E-signatures | 3 | F10, F11 |
| F28 | AI assistant | 3 | all |

**Shared foundations** (planned once for the whole system; changes affect everything): `withUser()`, `can()` and the role → permission map, RLS helper functions, the audit trigger, soft delete, the `worker` and `document` tables, storage buckets, the secure link machinery. Individual features are planned separately on top of these.

## 5. Decisions already made
These are settled. Record them as accepted decisions; reopen one only with a new decision that supersedes it.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | Three roles only: **Admin, Branch Manager, HR** (no Recruitment, no Read-only). Roles stored as data and checked through one `can()` module | Primeway's recruiters are its HR staff; keeps permissions and RLS simple. A Recruitment role can be added later without a rewrite |
| 2 | **Web app only.** Staff screens desktop-first; applicant link pages phone-first | Carers open links on mobile browsers |
| 3 | **Soft stage order:** only stages needing another stage's data are locked (2←1, 3←2, 5←4, 9←8, 10←3, 13←Gate 1, 14←related training, 15←all Gate 2 items, 16←Gate 2). Everything else in any order | Office staff can work in parallel while waiting on referees or DBS |
| 4 | **Stage colours:** grey not started, amber in progress or waiting, red only when overdue or failed, green complete, plus locked. **Gates stay strict** and cannot be overridden | Red stays meaningful; the CQC safety rule lives in the gates |
| 5 | **Prisma, run as the signed-in user:** every web-app query goes through `withUser()` (transaction, `set local role authenticated`, verified claims, branch and IP set with transaction-local `set_config`). Privileged client only in the worker and scripts | Keeps Prisma and keeps RLS as a second layer of protection |
| 6 | **All security, schema and RLS rules are built in Phase 1**, including the audit trail (database triggers), soft delete columns, link security and virus scanning | Security can't be added later; the beta uses real data |
| 7 | **Compliance status is calculated when read**, never stored | Never out of date; no nightly job needed |
| 8 | **Application link stays in Phase 1** with all its security | Crucial for recruiting |
| 9 | **E-signatures move to Phase 3.** Phase 1: online agreement (tick box and dropdown) for declarations and policy acknowledgements; offer letter and contract signed on paper, scanned and uploaded by staff. The paper route stays permanently | E-signatures would slow Phase 1 |
| 10 | **Agreement rules (UK law):** tick box never pre-ticked, dropdown has no default, full wording shown above the box; record stores **who** (typed name, worker, DOB-checked link session), **what** (stored copy of the exact wording or document, version and hash), **when** (server timestamp) and **where** (IP, browser). Records are insert-only; changed wording means a new agreement | Clear, positive action and provable evidence |
| 11 | The agreement is **not** the UK GDPR lawful basis for processing staff data (that is the contract and legal obligations) | Withdrawing it must not delete records |
| 12 | **AI features, smart date reading, DBS scans, SMS, daily summary, template editor and settings screens** are Phase 3 | Cut cost for a solo build; privacy gain (no ID images to AI providers) |
| 13 | **No DBS certificate copy in Phases 1–2;** only certificate details are recorded | Less sensitive data held |
| 14 | **Email only** for links in Phase 1. People with no email go through staff manual entry | SMS is Phase 3 |
| 15 | **Soft delete in the schema from day one**; bin screen in Phase 2 | Hard to retrofit |
| 16 | **Branch transfers are an Admin-only action**, logged, with a review flag for the receiving branch | Simple; CQC steps added later as a checklist |
| 17 | **Constants in code** for link expiry (3 days), lockout (5 attempts), upload limit (10 MB), idle timeout (30 min; 12 hours from 2026-12-05, ADR-026), stage target times. Only courses and document types are stored in the database | Fewer screens in Phase 1 |
| 18 | **Uploads:** JPEG, PNG or PDF, 10 MB, checked by content, quarantine bucket, ClamAV scan before anyone can open them, signed URLs of 60 seconds or less | Public upload page is the biggest risk |
| 19 | **Equal opportunities data** is optional, stored separately, never shown on the profile or used in decisions | UK GDPR, fair recruitment |
| 20 | **Two-factor:** authenticator app (TOTP) only; an Admin resets lost devices | No email codes |
| 21 | **Design:** follow the prototype in `docs/specs/design/prototype/` (blue accent, phases marked); the spec wins on behaviour | Single visual reference |

## 6. Security and privacy rules (non-negotiable)
- Every server action and route: verify session on the server, require MFA (`aal2`), re-check branch assignment, call `can()`, validate input with Zod.
- The browser never talks to the database or storage directly. Supabase Data API off for app tables; `anon` has no access.
- RLS on every table (branch scope and branch access both checked); no delete grant for app users; sensitive tables (health, DBS, equal opportunities, later confidential notes) have their own policies.
- Audit log is append-only and enforced in the database; covers every change, approval, override, login, link event and sensitive view or download.
- Secure links: 32+ random bytes, hashed, DOB check, lockout after 5, rate limits, expiry, link-bound `__Host-` cookie, no third-party scripts, no referrer, noindex, privacy notice shown first.
- No personal data in logs, email bodies, Sentry or URLs. Synthetic data only in development, tests and prompts.
- Secrets only in DigitalOcean environment settings; service-role key and privileged DB URL only in the worker. (From 2026-12-05 the web app also holds the secret key for Supabase Auth admin calls only, ADR-025.)
- Production data and backups stay in London. Primeway owns every account, the domain, the repository and the data.
- Before real data: DPIA, applicant privacy notice, retention periods. Personal data breaches go to the ICO within 72 hours where required.

## 7. How the project should be documented
Zak wants the docs to stay current with development:
- **Decisions:** every new decision made during the build is recorded when it is made, with its date, the options considered, the reason, the features affected and its status (proposed, accepted, superseded). The decisions in section 5 are the starting set.
- **Roadmap:** every feature and milestone across Phases 1–3 with its status.
- **Status:** what is in progress now, what is blocked, what comes next, open questions.
- **Features:** one doc per feature (purpose, permissions, flows, data and RLS, code map, tests, dependencies, "impact if changed", maintainer notes), updated with every change.
- **Future features:** Phases 2 and 3 kept visible with their dependencies.
- **Changelog** of spec and decision changes.
- **Testing and maintainer guides** that grow with the code.

## 8. Open items (decide during the build, record as decisions)
1. Gate 1 requirements: stages 1–12 complete?
2. Allow Gate 1 with a DBS Adult First check while the full certificate is pending?
3. May the same user complete a check and approve the gate for that worker?
4. Stage target times (proposed: references 14 days, DBS 28 days)
5. Accept HEIC photos from iPhones?
6. Email provider and its data processing terms
7. Retention periods, including unsuccessful applicants
8. CQC steps for branch transfers
9. Phase 2 data migration scope
10. File backup retention (proposed: last 4 weekly copies) and whether daily is needed
11. Absolute session length (proposed: 12 hours)
12. Online agreement: is a tick box enough for declarations and policy acknowledgements (employment adviser)? Dropdown wording? E-signature acceptability before Phase 3
13. Who may soft-delete a signed document (proposed: Admin only)
