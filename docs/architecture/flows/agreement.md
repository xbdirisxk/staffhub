# Agreements and paper signatures

Features F10 (application declaration, see C2) and F11. Source: AI spec §10a.

**Online agreement**
1. The full wording is shown on the page above the tick box.
2. Tick box "I have read and agree" renders unticked; a saved draft never restores a tick.
3. Signing-preference dropdown (`AGREE_ONLINE` / `PAPER_AT_OFFICE`, labels TBC, OQ-12) has no default.
4. The person types their full name.
5. The server's Zod schema rejects unless `agreed === true` and a preference is chosen.
6. Insert `agreement`: who (typed name, worker, DOB-checked link), what (immutable stored copy of the wording + version + sha256), when (server time), where (validated IP + user agent). Audited `AGREEMENT_RECORDED`.

**Paper signature**
1. Offer letter or contract signed on paper; staff upload the scan as `OFFER_LETTER_SIGNED` or `CONTRACT_SIGNED`.
2. Quarantine → scan → Pending review → approve.
3. Insert `agreement` with method `PAPER_SCANNED`, `document_id`, `recorded_by`.
4. An approved `CONTRACT_SIGNED` completes stage 10 automatically (C4).

Rules: agreement rows insert-only; changed wording = new version = new row; signed copies never replaced (a correction is a new upload, the old one kept); only Admin bins a signed copy. The agreement is not the GDPR lawful basis, so withdrawing it never deletes data (ADR-011).
