# F19: Audit search, reports, CSV exports

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §13; AI spec §2, §4 | F2, F12 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Admin search of the audit log, reports, the overrides report, full dashboard tiles and CSV export.

## Includes (from the spec)
- Audit log search (Admin, `audit.search`).
- Overrides report.
- Full dashboard tiles: expiring training and competencies, supervisions due, visa expiries, overrides, leavers.
- CSV export of any list (`export.csv`).
- Equal opportunities only as anonymous aggregate reporting.
- Prototype screens: reports, overrides, audit.

## Known rules and links
- None beyond the spec sections above.

## Security and privacy to plan
- CSV exports are a data-leak path: audit every export; decide who may export.
- Equal-opps aggregates must not allow re-identification in small groups.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
