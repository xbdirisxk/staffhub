# F21: Three fixed templates

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §3; AI spec §2, §8 | F5 | F26, F27 |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Offer letter, contract and reference request filled in from worker data and printed for paper signature.

## Includes (from the spec)
- Three templates fixed in code.
- Filled from the worker's data; printed; the signed copy comes back through F11.
- Prototype screens: generate-doc, settings-templates.

## Known rules and links
- E-signature of these documents arrives in Phase 3 (F27).

## Security and privacy to plan
- Generated documents hold personal data: audit generation.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
