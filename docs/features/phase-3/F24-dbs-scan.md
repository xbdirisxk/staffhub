# F24: DBS certificate scan with auto-deletion

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | readable §2, §3 | F8, F9 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Keep a scan of the DBS certificate only until Gate 2, then delete it automatically.

## Includes (from the spec)
- Upload of the DBS certificate scan.
- Automatic deletion after Gate 2 by the worker.

## Known rules and links
- No DBS copy is stored in Phases 1–2 (ADR-013).

## Security and privacy to plan
- Criminal offence data: strictest access and deletion proof.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
