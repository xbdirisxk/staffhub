# F6: Recruitment pipeline (stages, date rules, overrides)

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M5 | §6.1–6.3, §6.6 | F5 | F8, F10, F12, F18 |

## Purpose
Track each worker through the 16 stages, allow parallel work, stop impossible dates, and record every exception.

## Includes
- Stages, hard dependencies, derived state and colour (`../../domain/stages-and-dependencies.md`).
- Date rules as shared Zod, and the override (`../../domain/date-rules.md`).
- Stage records: who completed, when, evidence; references, RTW, DBS details, interview, offer.
- Manual entry screens for each stage (prototype "entered manually" flow) with the stage rail explaining locks.
- "Overridden" badge; `OVERRIDE` audit event.

## Excludes
Records for stages 11–14 (F7). Gates and stage 15 (F8). Stage 10 completion from the signed contract (F11). Stage 1 from the link (F10).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Complete a stage | ✓ | ✓ | ✓ | `stage.complete` |
| Override a date rule | ✓ | ✓ | ✓ | `daterule.override` |

## How it works
Server computes state from `worker_stage` rows and `TARGET_DAYS`. Completing a stage: check hard dependencies → validate dates (or require override) → write.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Complete stage 3 before stage 2 via the API | Refused | §6.2 |
| 2 | Complete stage 7 (RTW) before stage 2 | Allowed (no dependency) | §6.2 |
| 3 | Offer date before interview date | Refused; offer the override | §6.6 |
| 4 | Override with a 5-character reason | Refused (min 10) | §6.6 |
| 5 | Fix a typo in a date | Normal edit, audited, no override | §6.6 |
| 6 | References requested 15 days ago, not received | Red (overdue) with default 14 days | §6.3, OQ-04 |
| 7 | A referee's reference is rejected | Stage `FAILED`, red | §6.3 |
| 8 | DBS Update Service with an older certificate | Allowed if check date ≥ application | §6.6 |
| 9 | Try to complete stage 15 with "complete stage" | Refused; only gate approval sets it | §6.1 |
| 10 | Undo stage 3 after stage 10 is complete | Not specified — ask | gap |
| 11 | When stage 1 completes | G3 | G3 |
| 12 | Interview scoring, references process, identity evidence | G5, G6, G7 | gaps |
| 13 | "Agree online" chosen for the contract | Stage 10 still needs a paper contract | C4 |

## Data and RLS
`worker_stage`, `reference`, `right_to_work`, `dbs_record` (sensitive), `date_override`. Standard branch policy.

## Security and privacy
Rules enforced on the server; UI only mirrors. DBS outcome details are sensitive: not in notifications or logs.

## Risks to confirm
OQ-04 targets · C4 stage 10 · G3 · G5 · G6 · G7 · gap 10.

## Human review checkpoints
- **Plan:** walk through the dependency table and date-rule table; answer G3, G5–G7.
- **UI:** manual entry flow against the prototype, including locked and overridden states.
- **Server:** read the domain tests; check the ≥ vs > edges; Claude explains how state is derived.
- **Connect / before merge:** try scenarios 1, 3, 4 in the browser; see the badge and the audit row.

## Done when
- [ ] 100% unit coverage of the stage and date rule files in `src/features/`.
- [ ] An override creates the badge and an audit row.
- [ ] Hard dependencies enforced through the API.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | every dependency; every date rule pass/fail/edge/override; state and colour |
| RLS | stage tables per branch |
| E2E | complete stages in parallel; override flow |

## Code map
To fill in.

## Impact if changed
Stage state feeds gates (F8), dashboard counts (F12) and the CQC file (F18). Date-rule schemas are shared with forms in F5, F7, F10.

## Maintainer notes
Changing `TARGET_DAYS` changes colours immediately for everyone (computed on read).

## Change log
| Date | Change | PR |
| --- | --- | --- |
