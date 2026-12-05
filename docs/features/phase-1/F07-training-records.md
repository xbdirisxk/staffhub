# F7: Induction, training, shadowing and competency records

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M6 | §8, readable §9 | F4, F5 | F8, F15, F18 |

## Purpose
Simple records that give the evidence for stages 11–14 and the Gate 2 checks.

## Includes
| Record | Fields |
| --- | --- |
| Training | course (Admin list), completion date, expiry date, certificate upload, provider, method (online, classroom, practical) |
| Induction | modules, trainer, completion date, knowledge test score |
| Shadowing | shift dates, supervisor, hours, feedback, decision (`COMPLETE` / `MORE_NEEDED`) |
| Competency | type (medication, moving and handling, IPC, personal care, BLS, documentation, equipment- or client-specific), assessor, date, outcome (`COMPETENT` / `PARTLY` / `NOT_COMPETENT`), comments, actions, reassessment date, evidence |

- Assessor confirmation is a tick box tied to the signed-in user, not a drawn signature (prototype README).
- Competency rule: no approval for a service without `COMPETENT` for it.
- Records link to stages 11–14.

## Excludes
Training matrix and renewals (F15, F14). Supervisions (F16).

## Who can do what
All three roles create and edit records (`worker.write`).

## How it works
Record screens from the prototype's "Onboarding records" flow. Each save re-validates date rules (`INDUCTION_AFTER_OFFER`, `SHADOWING_AFTER_INDUCTION_TRAINING`, `COMPETENCY_AFTER_TRAINING`).

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Shadowing before Gate 1 | Stage 13 locked | §6.2 |
| 2 | Competency before its related training | Stage 14 locked for that type | §6.2, G9 |
| 3 | Outcome `NOT_COMPETENT` | Stage 14 `FAILED`, red; Gate 2 blocked | §6.3, §6.4 |
| 4 | Outcome `PARTLY` | Not competent for Gate 2; colour not specified — ask | gap |
| 5 | Shadowing decision `MORE_NEEDED` | Stage 13 not complete; more records can be added | §6.4 |
| 6 | Several shadowing records | Which one counts: not specified (latest is the likely reading) — ask | gap |
| 7 | Training certificate upload | Same upload pipeline as F5 | §10 |
| 8 | Expired training | Makes the worker Blocked? Spec says "expired document"; training expiry not stated — ask | gap, C6 |
| 9 | Mandatory courses for stage 12 | G8 | G8 |
| 10 | Services list for Gate 2 | G10 | G10 |
| 11 | Assessor confirmation tick box | Never pre-ticked (same rule as agreements, by analogy — confirm) | gap |

## Data and RLS
`training_record`, `induction_record`, `shadowing_record`, `competency_assessment`, `training_course` (F4). Standard branch policy. Audited by trigger.

## Security and privacy
Low sensitivity, but certificates are uploads: same quarantine rules.

## Risks to confirm
G8, G9, G10 · gaps 4, 6, 8, 11.

## Human review checkpoints
- **Plan:** answer G8–G10 — they decide how stages 12 and 14 work.
- **UI:** record forms against the prototype.
- **Server:** test that a `NOT_COMPETENT` outcome blocks; date rules on each record.
- **Before merge:** stage 11–14 evidence links visible on the profile.

## Done when
- [ ] Stage 11–14 evidence linked.
- [ ] Competency rule enforced.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | competency rule; date rules; stage completion from records |
| RLS | record tables per branch |
| E2E | record induction → training → (Gate 1) → shadowing → competency |

## Code map
To fill in.

## Impact if changed
Feeds Gate 2 (F8), the matrix (F15), the CQC file (F18). The competency types list is shared with Gate 2 services.

## Maintainer notes
—

## Change log
| Date | Change | PR |
| --- | --- | --- |
