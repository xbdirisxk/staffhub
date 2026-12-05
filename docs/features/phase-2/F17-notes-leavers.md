# F17: Confidential notes and leavers

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §3, §4; AI spec §2, §7 | F5 | F18, F20 |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Confidential HR notes, and a proper leaver process that keeps the record read-only.

## Includes (from the spec)
- `confidential_note` (sensitive table with its own policies).
- Mark as leaver: compliance status Leaver, record read-only, renewals and reminders stop, kept for the retention period (prototype).
- Prototype screens: worker notes, HR note, leaver.

## Known rules and links
- Turns on the `LEAVER` status path (C6).

## Security and privacy to plan
- Confidential notes are hidden from AI by default (Phase 3).
- Retention for leavers: OQ-07.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
