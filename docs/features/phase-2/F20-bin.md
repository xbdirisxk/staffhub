# F20: Bin screen, restore, 30-day removal

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §16; AI spec §2, §4 | F2, F9 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Recover mistaken deletions, and remove deleted data for good after 30 days.

## Includes (from the spec)
- Bin screen per branch.
- Restore by anyone who could delete the item; Admin restores anything (`bin.restore`).
- Permanent removal by Admin (`bin.purge`), and automatic removal after 30 days by the worker.
- The audit trail never goes to the bin.

## Known rules and links
- Soft delete columns already exist from F2 (ADR-015).

## Security and privacy to plan
- Permanently deleted data may remain in backups until they expire: say so in the privacy notice.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
