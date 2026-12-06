# StaffHub overview

StaffHub is Primeway Care's staff recruitment and compliance web app. It keeps every carer ready for a CQC inspection: nobody works alone until two approval gates are passed, and every check keeps evidence of who did it, when, and the document. Source: AI spec §1, `specs/project-context.md` §1.

## Who and what
- **Organisation:** Primeway Care, a UK domiciliary care company with several branches (the samples use North London, East London and Hertfordshire). Single company, not a multi-tenant product.
- **Users:** Primeway office staff in three roles: Admin, Branch Manager, HR (`domain/roles-and-permissions.md`).
- **Applicants and workers never log in.** They use secure, expiring links sent by email (`features/phase-1/F10-applicant-links.md`).
- **Regulation:** supports CQC Regulation 19 (fit and proper persons, Schedule 3 checks) and Regulation 18 (staffing: supervision and appraisal).
- **Data:** UK GDPR special category data (health, DBS) plus Right to Work and identity documents. All production data and backups stay in London.
- **Separate from CareHub**, Primeway's client system. No integrations (AI spec out-of-scope list, readable spec §18).
- **Builder:** Zak, alone, with Claude Code. Zak must be able to explain every change.

## The journey of a carer
```mermaid
graph LR
  A[Link sent or staff entry] --> B[Application and uploads]
  B --> C[Pending review]
  C --> D[Stages 1-12: offer, references, ID, RTW, DBS, contract, induction, training]
  D --> G1{Gate 1}
  G1 --> E[Shadowing and competency]
  E --> G2{Gate 2}
  G2 --> F[First independent shift]
```
- 16 stages; only stages that need another stage's data are locked (`domain/stages-and-dependencies.md`).
- Date rules stop impossible dates; staff may override with a reason (`domain/date-rules.md`).
- Gates are strict and cannot be overridden (`domain/gates-and-compliance-status.md`).
- Compliance status is worked out when read, never stored.

## Phases
| Phase | Goal | Features |
| --- | --- | --- |
| 1 — Foundation and recruitment | Primeway recruits and onboards carers in one pilot branch, with real data and full security | F1–F13 |
| 2 — Ongoing compliance | Renewals, training matrix, supervisions, CQC worker file, reports, bin, templates, migration | F14–F22 |
| 3 — After completion | AI, smart date reading, DBS scans, SMS, settings screens, e-signatures | F23–F28 |

All security, the schema, RLS, audit and soft delete are complete in Phase 1. Details: `roadmap.md`.

## Stack (fixed)
Next.js App Router with server actions on DigitalOcean App Platform (London), on Vercel during development and production tests (ADR-029) · Prisma, only through `withUser()` · Supabase Postgres, Auth (TOTP 2FA) and Storage (eu-west-2) · Node.js worker with pg-boss and ClamAV · DigitalOcean Spaces for file backups · Tailwind and shadcn/ui · React Hook Form and Zod · TanStack Query and TanStack Table · pdf-lib (later phases) · Vitest and Playwright · Sentry EU with PII scrubbed. Not used: Drizzle, AWS, analytics, third-party scripts. Full table: AI spec §3, `architecture/overview.md`.

## How it is protected (two layers)
1. **Server:** every action checks session, `aal2`, branch assignment, `can()`, Zod input.
2. **Database:** every query runs as the signed-in user through `withUser()`, so row-level security applies (ADR-001).

Plus: append-only audit log, soft delete, quarantine and virus scan before any file opens, short signed URLs, no personal data in logs or emails. See `security/README.md`.

## Where the open questions are
`open-questions.md`: 13 open items from the spec, 10 contradictions and 19 gaps, each with the default used until Zak decides.
