# Audit trail and soft delete

Source: AI spec §9 and readable spec §13, §16; ADR-006, ADR-015.

## Audit trigger
- Generic trigger `app.audit_row()` on every table except `audit_log`: insert, update, delete → one row with old and new JSON, `actor_user_id = auth.uid()`, `branch_id`, `ip = current_setting('app.client_ip', true)`.
- A soft delete is an update that sets `deleted_at` → logged with action `SOFT_DELETE`.
- Redact `token_hash`. Never store file contents.
- `actor_type`: `STAFF`, `APPLICANT_LINK`, `WORKER_JOB`.

## App-level events (written explicitly)
`LOGIN`, `LOGIN_FAILED`, `MFA_ENROLLED`, `LINK_SENT`, `LINK_OPENED`, `LINK_DOB_FAILED`, `LINK_LOCKED`, `DOCUMENT_VIEWED`, `DOCUMENT_DOWNLOADED`, `FILE_INFECTED`, `GATE_APPROVED`, `OVERRIDE`, `AGREEMENT_RECORDED`.

## Immutability
- `audit_log` is owned by a dedicated role. `revoke update, delete, truncate` from everyone else. Insert only through the security-definer trigger or function.
- No role, including Admin, can change or delete entries. A test proves `authenticated` cannot.
- The audit log never goes to the bin and is never purged by the app. Permanently deleted data may remain in backups until they expire.

## Where it shows
- Phase 1: the **History** tab on the worker profile (filtered by worker) — F12.
- Phase 2: Admin audit log search — F19.

## Soft delete
- Every deletable table has `deleted_at` and `deleted_by`. Hidden from every screen, search and export by RLS and query helpers.
- No hard delete grant to the app.
- Phase 1: who can delete what, and how a mistake is undone, is G13. Signed documents: Admin only.
- Phase 2: bin screen per branch, restore (anyone who could delete it; Admin anything), permanent removal by Admin, automatic removal after 30 days by the worker — F20.
