# Data protection (UK GDPR)

Not legal advice: Primeway confirms these with its advisers. Items marked **to confirm** are tracked in `../open-questions.md`.

## Data held
| Category | Examples | Where |
| --- | --- | --- |
| Identity and contact | name, DOB, NI number, address, phone, email, emergency contact | `worker` |
| Employment | job, hours, start date, status | `worker` |
| Right to Work | visa, sponsor, expiry, checks | `right_to_work`, documents |
| DBS (criminal offence data) | certificate details only, no copy | `dbs_record` |
| Health (special category) | health declaration answers | `health_declaration` |
| Equal opportunities (special category) | optional answers | `equal_opportunities`, aggregate only |
| Documents | ID, RTW, certificates, signed copies | Storage `documents` |
| Evidence | agreements, approvals, overrides, audit trail | various |

## Lawful basis
The employment contract and legal obligations (Schedule 3 checks under CQC Regulation 19, Right to Work). The online agreement is **not** the lawful basis (ADR-011). Special category and criminal offence conditions: to confirm in the DPIA.

## Before real data (F13)
- [ ] DPIA completed and approved by Primeway.
- [ ] Applicant privacy notice written and shown before any data entry on link pages.
- [ ] Retention periods agreed, including unsuccessful applicants and leavers (OQ-07).
- [ ] Processors listed with DPAs: Supabase, DigitalOcean, email provider (OQ-06), Sentry (C8).

## Data location
Production data and backups in London (Supabase eu-west-2, DigitalOcean LON). Sentry EU and possibly the email provider process in the EU (C8): no personal data to Sentry; first name only in emails.

## Rights and deletion
Soft delete hides data; permanent removal is Phase 2 (F20). Deleted data can remain in backups until they expire. Process for subject access and erasure requests: to confirm.

## Breaches
A personal data breach that risks people's rights is reported to the ICO within 72 hours of becoming aware. Steps: `../maintainer-guide/incident-response.md` (before beta).
