# Gates and compliance status

Source: AI spec §6.4–6.5, readable spec §6; ADR-005, ADR-007. Code: `src/features/gates/` (for example `gates.ts`, `compliance-status.ts`) plus a SQL function for list filtering.

## Gate 1 — Approved for shadowing
- Requirements: **stages 1–12 complete** (proposed, OQ-01).
- DBS Adult First instead of stage 9: flag `ALLOW_DBS_ADULT_FIRST_FOR_GATE1 = false` (OQ-02).
- The worker may go on shadow shifts with an experienced carer; never alone.

## Gate 2 — Approved for independent work
All of:
- Gate 1 approved.
- Stage 13 complete with decision `COMPLETE`.
- `COMPETENT` outcome for every service in the approval (service list: G10).
- Every mandatory document type approved, none waiting in Pending review.
- No expired document.
- No `FAILED` stage.

## How gates work
- `evaluateGate(worker, gate) => { ok, missing: { item, owner: 'office' | 'applicant' | 'referee' | 'dbs', link? }[] }` powers both the locked button and the **"Why blocked?"** panel.
- Approval records approver, role, branch, date, comments, restrictions and services (`gate_approval`). Audited as `GATE_APPROVED`.
- Any role may approve (`gate.approve`). Separation of duties: OQ-03 (default allowed, both recorded).
- Gate checks run on the server and **cannot be overridden or bypassed**. M7 "done when": Gate 2 is impossible through the API when any requirement is missing.
- Revoking an approval: columns exist, no flow (G11).

## Compliance status (worked out when read, never stored)
First match wins:
1. `employment_status = LEAVER` → `LEAVER` (grey)
2. any expired document, failed check or missing renewal → `BLOCKED` (red)
3. Gate 2 approved → `INDEPENDENT` (green)
4. Gate 1 approved → `SHADOWING` (blue-teal `#0A6A8C` on `#DDEFF7`)
5. else → `IN_PROGRESS` (amber)

Phase 1 note (C6): renewals and leavers are Phase 2, so in practice Phase 1 `BLOCKED` = expired document or failed check.

**Two implementations, one answer:** `computeComplianceStatus` in TypeScript, and a SQL view or function for list filters. A test must assert both agree on the same fixtures. Change one, change both.

Employment status (`ACTIVE`, `INACTIVE`, `SUSPENDED`, `LEAVER`) is stored separately.
