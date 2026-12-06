# Date rules and override

Source: AI spec §6.6, readable spec §8. Code: shared Zod schemas in the feature's `schema.ts`, used by forms **and** server; rule logic in plain TS files in the same feature folder (ADR-023).

## Rules
Rules apply only when both dates exist.

| Rule id | Must be true |
| --- | --- |
| `INTERVIEW_AFTER_APPLICATION` | interview ≥ application |
| `OFFER_AFTER_INTERVIEW` | offer ≥ interview |
| `REF_RECEIVED_AFTER_REQUESTED` | reference received ≥ requested |
| `DBS_CERT_AFTER_APPLICATION` | new DBS: certificate ≥ DBS application |
| `DBS_UPDATE_CHECK_AFTER_APPLICATION` | Update Service: check date ≥ application (the certificate may be older) |
| `INDUCTION_AFTER_OFFER` | induction > offer |
| `SHADOWING_AFTER_INDUCTION_TRAINING` | shadowing > induction and > mandatory training |
| `COMPETENCY_AFTER_TRAINING` | competency > related training |
| `FIRST_SHIFT_AFTER_ALL` | first shift > Gate 2 and > DBS, RTW, references, induction, training, shadowing, competency |
| `EXPIRY_AFTER_ISSUE` | any document expiry > issue |
| `NEXT_REVIEW_AFTER_LAST` | next review > last assessment |

Note the difference between ≥ (same day allowed) and > (must be later). Test both edges for each rule.

## Override
- Any role (`daterule.override`), with a mandatory reason of at least 10 characters.
- Inserts a `date_override` row: rule id, field, original value, reason, user, time. Audited as `OVERRIDE`.
- Shows an "Overridden" badge on the profile (and later in the CQC worker file).
- Correcting a typo is a normal edit (audited), not an override.
- Gate requirements can never be overridden.

## Edge cases
- Dates are `date` (no time); compare in Europe/London calendar days. Display `dd MMM yyyy`.
- Editing one date can break a rule against a date saved earlier: the server re-checks every rule touching the changed field.
- An override covers the value it was made for; whether a later edit of that date needs a new override is not specified — ask when F6 starts.
