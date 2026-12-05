# F16: Supervisions, appraisals, spot checks

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §3; AI spec §2, §8 | F5 | F18 |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Evidence for CQC Regulation 18: supervision, appraisal, spot checks and medication observations.

## Includes (from the spec)
- Records for supervisions, appraisals, spot checks and medication observations.
- Prototype screens: supervisions, record supervision.
- Placeholder tables reserved: `supervision`, `appraisal`, `spot_check`.

## Known rules and links
- `NEXT_REVIEW_AFTER_LAST` date rule applies.

## Security and privacy to plan
- May hold sensitive performance notes: decide sensitivity before building.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
