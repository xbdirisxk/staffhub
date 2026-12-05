# F5: Worker profile and documents

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M4 | §8, §10 (uploads), readable §7 | F3, F4, F9 (scan, stubbed until M8: C1) | F6, F7, F10, F11, F12, F16, F17 |

## Purpose
The single official record of each worker, and the place their documents are uploaded, reviewed and opened safely.

## Includes
- Create a worker by staff entry (`source = STAFF`, `entered_by_staff`), view and edit the profile: personal, employment, visa and RTW, DBS details, recruitment records.
- Profile tabs (Phase 1): overview, onboarding, documents, training, history, edit (history content is F12).
- Staff document upload: type by magic bytes, 10 MB, server-chosen path, signed upload URL to `quarantine`, row `PENDING_SCAN`.
- Scan stubbed until F9: files stay unviewable.
- View and download through a ≤ 60 s signed URL, audited.
- Employment status shown, separate from compliance status.
- Sensitive sections (DBS, health) gated by their own policies.

## Excludes
Stages (F6), records for training etc. (F7), applicant uploads by link (F10), Pending review queue (F10), compliance tab and notes (Phase 2).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Read / edit worker | ✓ | ✓ | ✓ | `worker.read`, `worker.write` |
| Read DBS, health | ✓ | ✓ | ✓ | `sensitive.read` |
| Soft delete a record | ✓ | ✓ | ✓ | `record.delete` (G13) |
| Soft delete a signed document | ✓ | ✗ | ✗ | Admin only |
| Change employment status | ? | ? | ? | G12 |

## How it works
`../../architecture/flows/upload-scan-review.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Upload a `.pdf` that is really an HTML file | Refused: magic bytes don't match | §10 |
| 2 | Upload 11 MB | Refused with a clear message | §10 |
| 3 | Upload HEIC from an iPhone | Refused for now | OQ-05 |
| 4 | Staff try to open a `PENDING_SCAN` file | No view or download offered; server refuses | §10 |
| 5 | Signed URL shared after 60 s | Expired | §10 |
| 6 | Expiry date before issue date | Refused by `EXPIRY_AFTER_ISSUE` unless overridden | §6.6 |
| 7 | Duplicate worker (same name and DOB) | Not specified — ask | gap |
| 8 | Applicant withdraws or isn't hired | No status for it | G1 |
| 9 | Employee number format | Not specified | G17 |
| 10 | Worker set to suspended | Who and where: G12 | G12 |
| 11 | Deleting a record by mistake | Undo before the Phase 2 bin: G13 | G13 |
| 12 | Equal opportunities data | Never shown on the profile | §8, ADR-019 |

## Data and RLS
`worker`, `document`, `right_to_work`, `dbs_record` (sensitive), `reference`. Standard branch policy; sensitive tables with `has_role`. Audit: trigger + `DOCUMENT_VIEWED`, `DOCUMENT_DOWNLOADED`.

## Security and privacy
IDOR: every id from a URL read inside branch scope. No personal data in logs or URLs (use ids). Storage paths are random; buckets private. `Content-Disposition` set; never render untrusted HTML or SVG inline.

## Risks to confirm
C1 scan stub · OQ-05 HEIC · G1 not hired · G2 worker created at link time · G12 employment status · G13 soft delete · G17 employee number · gap 7.

## Human review checkpoints
- **Plan:** profile fields against readable spec §7; which tab holds which section; answers to G1, G12, G17.
- **UI:** profile tabs against the prototype (worker profile flow), all states, desktop width.
- **Server:** Claude explains the upload path step by step and why the file can't be opened yet; sensitive policies.
- **Connect / before merge:** upload a test PDF and a renamed non-PDF; confirm neither opens before scan; check audit rows.

## Done when
- [ ] Profile create, read, update with audit rows.
- [ ] Sensitive tables gated by policy (tested).
- [ ] Uploads land in quarantine as `PENDING_SCAN` and cannot be opened.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | file type and size checks; date rules on documents |
| RLS | worker, document and sensitive tables per branch and role |
| E2E | create worker, upload, see it pending |

## Code map
To fill in.

## Impact if changed
`worker` and `document` are shared foundations: F6–F12 and most Phase 2 features read them. Changing review statuses affects F8, F9, F10.

## Maintainer notes
Support: a stuck `PENDING_SCAN` file means the worker service is down (F9).

## Change log
| Date | Change | PR |
| --- | --- | --- |
