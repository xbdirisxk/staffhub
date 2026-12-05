# F8: Gates and compliance status

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M7 | §6.4, §6.5 | F6, F7 | F12, F14, F18, F22, F24 |

## Purpose
The CQC safety rule: nobody shadows before Gate 1 and nobody works alone before Gate 2, with a clear list of what is missing and who must act.

## Includes
- `evaluateGate()` and the "Why blocked?" panel; approve Gate 1 and Gate 2.
- Approval record: approver, role, branch, date, comments, restrictions, services.
- `computeComplianceStatus()` in TypeScript and the matching SQL function or view; a test that they agree.
- Status pills and colours across the app.

## Excludes
Revoking a gate (G11). Renewals (F14). Leaver flow (F17).

## Who can do what
All three roles approve gates (`gate.approve`). No one can override a gate.

## How it works
`../../domain/gates-and-compliance-status.md`, `../../architecture/flows/gate-approval.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Approve Gate 2 via the API with one document still pending review | Refused | §6.4, M7 |
| 2 | All Gate 2 items met | Approve enabled; stage 15 complete | §6.4 |
| 3 | A document expires after Gate 2 | Status `BLOCKED` on next read | §6.5 |
| 4 | Gate 1 with DBS Adult First only | Refused (flag off) | OQ-02 |
| 5 | Same person completed the DBS check and approves Gate 1 | Allowed; both recorded | OQ-03 |
| 6 | Two users approve the same gate at once | Not specified — the second should be refused (unique per worker and gate; confirm) | gap |
| 7 | TS and SQL status disagree | Test fails; build blocked | §6.5 |
| 8 | Worker suspended | Compliance status unchanged (separate field) | §6.5 |
| 9 | Right to Work expires after Gate 2: is the gate revoked? | Status Blocked; revoking not specified | G11 |
| 10 | "Missing renewal" in Phase 1 | No renewals yet | C6 |

## Data and RLS
`gate_approval`, status view/function. Standard branch policy. Audit `GATE_APPROVED`.

## Security and privacy
Gate checks run inside the approval transaction on the server. The "Why blocked?" panel must not show sensitive details (for example a DBS outcome) beyond the item name — assumption, confirm.

## Risks to confirm
OQ-01 · OQ-02 · OQ-03 · C6 · G10 · G11 · gap 6.

## Human review checkpoints
- **Plan:** confirm Gate 1 list (OQ-01) and separation of duties (OQ-03).
- **UI:** "Why blocked?" against the prototype's gate screens.
- **Server:** read `evaluateGate` tests item by item; see the TS/SQL agreement test.
- **Before merge:** try to approve Gate 2 with something missing using the API.

## Done when
- [ ] Gate 2 impossible through the API when any requirement is missing (test).
- [ ] TS and SQL compliance status agree on the same fixtures (test).
- [ ] "Why blocked?" lists every missing item with its owner.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | every gate requirement; every status branch in order |
| Integration | TS vs SQL agreement |
| E2E | full path to Gate 2 |

## Code map
To fill in.

## Impact if changed
Status is used by every list, the dashboard, renewals, the CQC file and migration. Changing gate requirements changes who may work: needs Zak's decision and an ADR.

## Maintainer notes
"Why is this worker blocked?" — open the profile; the panel lists it.

## Change log
| Date | Change | PR |
| --- | --- | --- |
