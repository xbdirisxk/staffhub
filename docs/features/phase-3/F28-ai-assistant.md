# F28: AI assistant

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | readable §17; AI spec §2 | all | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
MCP connector, in-app assistant and scheduled AI tasks.

## Includes (from the spec)
- MCP connector for business Claude, ChatGPT and Gemini plans; in-app assistant; scheduled AI tasks (as in v2 section 16).
- Design reviewed again before building, including which data the AI can see.
- Who may use AI features: to be decided in Phase 3.

## Known rules and links
- None beyond the spec sections above.

## Security and privacy to plan
- Health, DBS and confidential data hidden from AI by default.
- New DPIA entry and provider DPAs.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
