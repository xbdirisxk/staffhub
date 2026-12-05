# F14: Renewals and reminders

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §3, §12; AI spec §2 | F8, F9, F10 | F18 |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Keep workers compliant after onboarding: expiry reminders and automatic document request links.

## Includes (from the spec)
- Expiry reminders at configurable periods (default 60 and 30 days); document types already hold `reminder_days`.
- Automatic document request link when a document reaches its reminder period.
- Reminders for outstanding references, DBS and Right to Work, with one-click chase.
- Prototype screen: renewals.

## Known rules and links
- Makes "missing renewal" in compliance status real (C6).
- Reuses the link machinery (F10) and the worker service (F9).

## Security and privacy to plan
- Reminder emails must carry no personal data beyond the first name.
- Automatic links must not be sent to leavers or suspended workers (confirm).

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
