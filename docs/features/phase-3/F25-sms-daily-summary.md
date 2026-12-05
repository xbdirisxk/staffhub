# F25: SMS and daily summary

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | readable §12; AI spec §2 | F9, F10 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Reach people without email, and give managers a daily summary.

## Includes (from the spec)
- SMS fallback for people without email; texts are generic.
- Daily manager summary email per branch, no combined view.
- Prototype screen: daily-summary.

## Known rules and links
- Phase 1 is email only (ADR-014).

## Security and privacy to plan
- SMS provider with UK/EU processing and a DPA.
- No personal data in texts.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
