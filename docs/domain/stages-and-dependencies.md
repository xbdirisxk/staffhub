# Stages and dependencies

Source: AI spec §6.1–6.3, readable spec §6; ADR-004, ADR-005. Code: `src/features/stages/` (for example `dependencies.ts`) (names indicative; confirm in the architecture session). Enforced on the server; the UI only mirrors it.

## The 16 stages
| # | Code | Name | Notes |
| --- | --- | --- | --- |
| 1 | `APPLICATION_RECEIVED` | Application received | When it completes: G3 |
| 2 | `INTERVIEW_COMPLETED` | Interview completed | Interview form fields: G5 |
| 3 | `CONDITIONAL_OFFER` | Conditional offer | |
| 4 | `REFERENCES_REQUESTED` | References requested | How references work: G6 |
| 5 | `REFERENCES_APPROVED` | References approved | |
| 6 | `IDENTITY_VERIFIED` | Identity verified | What is recorded: G7 |
| 7 | `RIGHT_TO_WORK_CHECKED` | Right to Work checked | `right_to_work` table |
| 8 | `DBS_SUBMITTED` | DBS submitted | |
| 9 | `DBS_RECEIVED_REVIEWED` | DBS certificate received and reviewed | `dbs_record`, details only |
| 10 | `CONTRACT_COMPLETED` | Contract completed | Completes automatically when an approved `CONTRACT_SIGNED` document exists (C4) |
| 11 | `CORPORATE_INDUCTION` | Corporate induction | `induction_record` |
| 12 | `MANDATORY_TRAINING` | Mandatory training | Which courses: G8 |
| 13 | `SHADOWING_COMPLETED` | Shadowing completed | `shadowing_record` |
| 14 | `COMPETENCY_ASSESSED` | Competency assessed | `competency_assessment` |
| 15 | `GATE_2_APPROVED` | Final compliance approval (Gate 2) | Set only by gate approval, never by "complete stage" |
| 16 | `FIRST_INDEPENDENT_SHIFT` | First independent shift | Date entered manually |

Each stage records who completed it, the date and its evidence (`worker_stage`, unique per worker and stage).

## Hard dependencies (the only ordering enforced)
| Stage | Locked until |
| --- | --- |
| 2 Interview completed | 1 complete |
| 3 Conditional offer | 2 complete |
| 5 References approved | 4 complete |
| 9 DBS received and reviewed | 8 complete |
| 10 Contract completed | 3 complete |
| 13 Shadowing completed | Gate 1 approved |
| 14 Competency assessed | the related course complete, per competency type (G9) |
| 15 Gate 2 | every Gate 2 requirement |
| 16 First independent shift | Gate 2 approved |

Every other stage can be started and completed in any order. Date rules still apply whenever both dates exist (`date-rules.md`).

## Stage state (worked out, not stored) and colour
| State | Colour | Rule |
| --- | --- | --- |
| `LOCKED` | locked style | any hard dependency unmet |
| `NOT_STARTED` | grey | no data |
| `IN_PROGRESS` | amber | started or waiting on a third party, within target time |
| `OVERDUE` | red | started and now > `started_at` + `TARGET_DAYS[stage]` |
| `FAILED` | red | rejected reference, DBS outcome needing review, competency `NOT_COMPETENT` |
| `COMPLETE` | green | completed with evidence |

Red is kept for things that need action. `TARGET_DAYS` (OQ-04): references 14, DBS 28, others null (never overdue).

## Edge cases to test
- Completing a locked stage through the API is refused, whatever the UI shows.
- Undoing a stage that another stage depends on (for example stage 3 after stage 10 completed): not specified — ask (add to `open-questions.md` when it comes up).
- A stage with a target but no `started_at` is not overdue.
- `FAILED` wins over `OVERDUE` and `IN_PROGRESS` when both apply (colour is red either way; confirm the label shown).
