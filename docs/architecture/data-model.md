# Data model (Phase 1)

**Draft from AI spec §8.** The data-design session (with `db-rls-reviewer`) turns this into final columns, types, indexes and delete behaviour. Do not create Phase 2 or 3 tables yet.

## Conventions (every table)
- `uuid` primary key, default `gen_random_uuid()`.
- `created_at`, `created_by`, `updated_at`, `updated_by`.
- Soft delete: `deleted_at timestamptz null`, `deleted_by uuid null` on every deletable table.
- Unique constraints as partial indexes `where deleted_at is null`.
- Enums are Postgres enums. Timestamps `timestamptz`; dates `date`. UK display `dd MMM yyyy`, Europe/London.
- RLS enabled, audit trigger attached (`rls-matrix.md`, `audit-and-soft-delete.md`).

## Tables
| Table | Key columns / notes | Sensitive | Feature |
| --- | --- | --- | --- |
| `branch` | name, code, active | | F3, F4 |
| `staff_user` | id = `auth.users.id`, full_name, email, status (`INVITED`/`ACTIVE`/`DEACTIVATED`, ADR-027), invited_by, invited_at, setup_completed_at | | F3 |
| `user_branch_role` | user_id, branch_id (null for ADMIN = all), role enum | | F3 |
| `worker` | branch_id, employee_no, names, dob, ni_number, contact, address, emergency contact, job_title, employment_type, hours, line_manager_id, start_date, first_independent_shift_date, employment_status, transfer_review_pending, entered_by_staff, source (`LINK`/`STAFF`) | personal | F5 |
| `worker_stage` | worker_id, stage enum, started_at, completed_at, completed_by, status_detail, evidence notes; unique (worker_id, stage) | | F6 |
| `document_type` | branch_id null = shared, name, requires_issue_date, requires_expiry_date, reminder_days int[], mandatory_for_gate2 | | F4 |
| `document` | worker_id, document_type_id, storage_path, issue_date, expiry_date, number, review_status (`PENDING_SCAN`/`PENDING_REVIEW`/`APPROVED`/`REJECTED`/`INFECTED`), reviewed_by, reviewed_at, reject_reason, source | personal | F5 |
| `reference` | worker_id, referee details, requested_at, received_at, outcome, approved_by | personal | F6 |
| `right_to_work` | worker_id, visa_type, sponsor, expiry_date, check_date, follow_up_dates | personal | F6 |
| `dbs_record` | worker_id, certificate_no, issue_date, level, outcome, update_service, update_check_date, application_date, checked_by, checked_at — **no file** | **yes** | F6 |
| `health_declaration` | worker_id, answers jsonb, submitted_at | **yes** | F10 |
| `equal_opportunities` | optional answers; never joined into profile queries; aggregate only | **yes** | F10 |
| `application_form` | worker_id, data jsonb (Zod-validated), employment history with gap explanations, submitted_at | personal | F10 |
| `training_course` | branch_id null = shared, name, validity_months, active | | F4 |
| `training_record` | worker_id, course_id, completed_on, expires_on, provider, method, certificate_document_id | | F7 |
| `induction_record` | worker_id, modules, trainer, completed_on, test_score | | F7 |
| `shadowing_record` | worker_id, shift dates, supervisor, hours, feedback, decision (`COMPLETE`/`MORE_NEEDED`) | | F7 |
| `competency_assessment` | worker_id, type, assessor, assessed_on, outcome (`COMPETENT`/`PARTLY`/`NOT_COMPETENT`), comments, actions, reassess_on, evidence_document_id | | F7 |
| `gate_approval` | worker_id, gate (`GATE_1`/`GATE_2`), approved_by, role, approved_at, comments, restrictions, services text[]; revoked_at/by/reason | | F8 |
| `date_override` | worker_id, rule_id, field, original_value, reason, by, at | | F6 |
| `secure_link` | branch_id, worker_id, purpose (`APPLICATION`/`DOCUMENT_REQUEST`; `SIGNATURE` reserved), token_hash (unique), requested_document_type_ids, expires_at, status (`ACTIVE`/`LOCKED`/`EXPIRED`/`CANCELLED`/`COMPLETED`), failed_attempts, sent_by, sent_at, last_opened_at | | F10 |
| `link_attempt` | link_id, ip_hash, success, at | | F10 |
| `worker_transfer` | worker_id, from_branch, to_branch, reason, by, at, reviewed_by, reviewed_at | | F12 |
| `notification` | branch_id, user_id (null = all branch staff), type, payload (no sensitive data), read_at | | F10, F12 |
| `agreement` | branch_id, worker_id, kind (`APPLICATION_DECLARATION`/`POLICY_ACK`/`OFFER_LETTER`/`CONTRACT`), method, agreed_document_id, statement_version, statement_sha256, agreed_full_name, link_id, agreed_at, ip, user_agent, signing_preference, document_id, recorded_by — **insert-only** | personal | F10, F11 |
| `audit_log` | bigserial id, at, actor_user_id, actor_type (`STAFF`/`APPLICANT_LINK`/`WORKER_JOB`), branch_id, ip, action, table_name, row_id, old jsonb, new jsonb — **append-only** | contains personal data | F2 |

**Enums:** role, stage, review_status, link purpose, link status, gate, shadowing decision, competency outcome, employment_status, signature_method (`ONLINE_AGREEMENT`/`PAPER_SCANNED`/`E_SIGNATURE`), agreement kind, actor type.

**Placeholders, do not create:** Phase 2 `supervision`, `appraisal`, `spot_check`, `confidential_note`, `leaver`, `template`. Phase 3 `signature_request`.

## Relationships
```mermaid
erDiagram
  branch ||--o{ user_branch_role : has
  staff_user ||--o{ user_branch_role : has
  branch ||--o{ worker : holds
  worker ||--o{ worker_stage : has
  worker ||--o{ document : has
  document_type ||--o{ document : types
  worker ||--o{ reference : has
  worker ||--o| right_to_work : has
  worker ||--o| dbs_record : has
  worker ||--o| health_declaration : has
  worker ||--o| equal_opportunities : has
  worker ||--o| application_form : has
  training_course ||--o{ training_record : for
  worker ||--o{ training_record : has
  worker ||--o{ induction_record : has
  worker ||--o{ shadowing_record : has
  worker ||--o{ competency_assessment : has
  worker ||--o{ gate_approval : has
  worker ||--o{ date_override : has
  worker ||--o{ secure_link : receives
  secure_link ||--o{ link_attempt : logs
  worker ||--o{ worker_transfer : moves
  worker ||--o{ agreement : gives
  document ||--o| agreement : evidences
```

## Open points for the data-design session
- Whether child tables carry their own `branch_id` (needed for the standard policy) and how transfers update it — C3.
- Cardinality of `right_to_work`, `dbs_record` (one or many per worker, e.g. a renewed DBS).
- Not-hired applicants (G1), worker created at link time (G2), employee number (G17).
- Mandatory flag for courses (G8), competency ↔ course and service mapping (G9, G10).
