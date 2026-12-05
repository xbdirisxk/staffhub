# F11: Agreements and paper signatures

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M10 | §10a, readable §11 | F5, F10 | F6 (stage 10), F18, F27 |

## Purpose
Provable records that a person agreed to a wording or signed a document, meeting UK law, while signatures stay on paper in Phase 1.

## Includes
- Policy acknowledgements as online agreements (the application declaration is built in F10, C2).
- "Record a signed document": staff upload a scanned `OFFER_LETTER_SIGNED` or `CONTRACT_SIGNED` → quarantine → scan → Pending review → approve → `agreement` row with method `PAPER_SCANNED`.
- Stage 10 completes automatically from an approved `CONTRACT_SIGNED`.
- Method badge everywhere: "Online agreement" / "Paper, scanned".
- Signed copies immutable; corrections are new uploads; Admin-only soft delete.

## Excludes
E-signatures (F27). Generating offer letters and contracts from templates (F21).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Record a paper signature | ✓ | ✓ | ✓ | `agreement.record` |
| Soft delete a signed copy | ✓ | ✗ | ✗ | Admin only |

## How it works
`../../architecture/flows/agreement.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Checkbox on first render | Unticked; dropdown "Choose…" | §10a, M10 |
| 2 | Submit without both | Server rejects | §10a, M10 |
| 3 | Update an agreement row | Refused by the database | §10a, M10 |
| 4 | Wording changes | New version, new row; old rows unchanged | §10a |
| 5 | Upload a new scan over a signed contract | Not allowed; new upload, old kept | §10a, M10 |
| 6 | Contract scan rejected in review | Stage 10 not complete | §10a |
| 7 | Person withdraws agreement | Records stay (not the lawful basis) | ADR-011 |
| 8 | "Agree online" chosen | Stored; does not complete stage 10 | C4 |
| 9 | Transfer of a worker with agreements | C3 | C3 |
| 10 | Time shown | Stored UTC (`timestamptz`), shown Europe/London | §10a |
| 11 | IP behind a proxy | From the trusted proxy header, validated | §10a |

## Data and RLS
`agreement` (insert-only), `document` (signed types; file fields not updatable). Audit `AGREEMENT_RECORDED`.

## Security and privacy
Stored copy of the exact wording in the `documents` bucket with sha256; insert-only enforced by grants, not just code.

## Risks to confirm
OQ-12 · C2 · C3 · C4.

## Human review checkpoints
- **Plan:** confirm C4 and the policy acknowledgement wording source.
- **UI:** "Record a signed document" against the prototype; method badges.
- **Server:** see the test that `agreement` cannot be updated; check the stored hash.
- **Before merge:** approve a scanned contract and watch stage 10 turn green.

## Done when
- [ ] Checkbox renders unticked and dropdown unselected (test).
- [ ] Server rejects submit without both.
- [ ] Agreement row stores who, what (copy + hash), when and where, and cannot be updated.
- [ ] Approved scanned contract completes stage 10.
- [ ] Signed copy cannot be replaced.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | Zod rejects; hash computed |
| RLS | insert-only; signed document file fields locked |
| E2E | record a signed contract → stage 10 |

## Code map
To fill in.

## Impact if changed
The CQC file (F18) and e-signatures (F27) depend on the agreement record shape.

## Maintainer notes
Never "fix" an agreement row; record a new one and explain in the audit trail.

## Change log
| Date | Change | PR |
| --- | --- | --- |
