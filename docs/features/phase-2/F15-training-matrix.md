# F15: Training matrix

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §9; AI spec §2 | F7 | F18 |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
See every worker against every course, with overdue and expiring items highlighted.

## Includes (from the spec)
- Matrix view of workers × courses for the current branch.
- Overdue and expiring highlighted.
- Prototype screen: matrix.

## Known rules and links
- Reads `training_record` and `training_course` only.

## Security and privacy to plan
- Branch-scoped like every list.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
