# Branch transfer

Feature F12. Source: AI spec §5. **Do not build until C3 is decided.**

1. Admin picks the worker, the receiving branch and a reason.
2. One transaction: update `worker.branch_id` and every dependent row's `branch_id`; insert `worker_transfer` (from, to, reason, by, at); set `worker.transfer_review_pending = true`.
3. The receiving branch sees a "Transfer review" flag. A Branch Manager or HR user there presses **Mark reviewed** (logged), which sets `reviewed_by`, `reviewed_at` and clears the flag.
4. The worker's history moves with them.

Conflict (C3): `agreement`, signed documents and `audit_log` cannot be changed by the app. Decide how their `branch_id` is handled first. CQC extra steps: OQ-08.
