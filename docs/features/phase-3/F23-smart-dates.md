# F23: Smart date reading

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | AI spec §2; readable §3 | F5, F10 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Suggest dates read from uploaded documents; staff verify.

## Includes (from the spec)
- Reads issue and expiry dates from uploads and suggests them (the old prototype's lavender "suggested" fields).

## Known rules and links
- Phase 1 staff type dates by hand (ADR-012).

## Security and privacy to plan
- Sends ID images to an AI provider: needs a new DPIA entry and provider DPA.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
