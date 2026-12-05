# F26: Template editor and settings screens

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | readable §3; AI spec §2 | F21 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Let Admins change templates and the constants that Phase 1 keeps in code.

## Includes (from the spec)
- Template editor.
- Settings screens for link expiry, lockout limit and reminder periods.
- Prototype screens: settings-reminders, settings-security.

## Known rules and links
- Phase 1 keeps these as constants (ADR-017).

## Security and privacy to plan
- Security settings must have safe minimums that the screen cannot go below (to decide).

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
