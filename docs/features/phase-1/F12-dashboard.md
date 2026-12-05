# F12: Dashboard, search, worker history and transfers

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M11 | §5, §9, readable §13 | F2, F8 | F19 |

## Purpose
Give each branch a working view of its people, a search bar, each worker's history from the audit log, and a safe way for an Admin to move a worker between branches.

## Includes
- Basic branch dashboard: filterable worker list for the current branch (default: active workers), onboarding progress by stage, workers blocked, uploads pending review, links locked.
- Worker list groups via the status dropdown (prototype): blocked, in onboarding, shadowing only, inactive, suspended, leavers.
- One search bar for workers in the current branch.
- Notifications page and bell.
- History tab on the worker profile from `audit_log`.
- Admin-only transfer with reason; "Transfer review" flag; "Mark reviewed" in the receiving branch.

## Excludes
Full dashboard tiles, reports, CSV export, audit search (F19). Daily summary (F25).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Dashboard, search, history | ✓ | ✓ | ✓ | `worker.read`, `worker.history.read` |
| Transfer | ✓ | ✗ | ✗ | `worker.transfer` |
| Mark transfer reviewed | ✓ | ✓ | ✓ | not defined; spec says receiving Branch Manager or HR |

## How it works
`../../architecture/flows/transfer.md`. Lists filter by status through the SQL status function (F8).

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Search for a worker in another branch | Not found | §5 |
| 2 | History tab | Shows audit entries for that worker; sensitive values? Not specified — ask whether old/new JSON of DBS/health is shown | M11, gap |
| 3 | Transfer | Moves all rows, sets review flag, logs reason | §5, M11 |
| 4 | Insert-only rows during transfer | C3 — do not build until decided | C3 |
| 5 | Transfer to the same branch | Refused (assumption — confirm) | gap |
| 6 | Worker mid-onboarding with active links | Not specified — ask | gap |
| 7 | CQC extra steps | Checklist later | OQ-08 |
| 8 | Dashboard counts with soft-deleted workers | Excluded | §7 |

## Data and RLS
`worker_transfer`, `notification`, `audit_log` (read), status function. Audit: trigger on transfer rows.

## Security and privacy
Search input never logged. History must not expose redacted fields (`token_hash`). Transfer is the only path that changes `branch_id`.

## Risks to confirm
C3 · OQ-08 · G16 · gaps 2, 5, 6.

## Human review checkpoints
- **Plan:** decide C3 first.
- **UI:** dashboard and lists against the prototype "Branch dashboard" flow.
- **Server:** transfer transaction explained step by step; RLS tests after transfer (old branch can't see, new can).
- **Before merge:** transfer a test worker and check both branches.

## Done when
- [ ] Transfer moves all rows and sets the review flag.
- [ ] History tab shows audit entries.
- [ ] Dashboard counts match the lists.

## Tests
| Type | What it proves |
| --- | --- |
| Integration | transfer moves every dependent row |
| RLS | visibility before and after transfer |
| E2E | search, dashboard, history, transfer, mark reviewed |

## Code map
To fill in.

## Impact if changed
F19 builds reports on these lists. Transfer touches every branch-scoped table: any new table must be added to the transfer.

## Maintainer notes
When a new branch-scoped table is added, update the transfer function and its test.

## Change log
| Date | Change | PR |
| --- | --- | --- |
