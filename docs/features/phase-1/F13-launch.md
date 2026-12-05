# F13: Hardening and beta launch

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M12 | §2 item 14, §13, §15 M12, readable §15 | F1–F12 | – |

## Purpose
Prove Phase 1 is safe for real data in one pilot branch, and put the legal paperwork in place before any real person's data is entered.

## Includes
- Security review of every route and action (`security-reviewer`), header check, dependency audit.
- Restore test of the database and files.
- Non-code prerequisites: DPIA, applicant privacy notice, retention periods agreed (OQ-07), email provider DPA (OQ-06).
- Production setup in London; Primeway owns every account.
- Go-live checklist: `../../security/go-live-checklist.md`.

## Excludes
Phase 2 features.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | Retention not agreed | No real data | §2 item 14, OQ-07 |
| 2 | Restore test fails | No go-live | M12 |
| 3 | A route skips `can()` | Found by review; fixed before launch | §4 |
| 4 | Data breach after launch | ICO within 72 hours where required | readable §15 |
| 5 | Sentry or email outside London | Recorded in DPIA | C8 |

## Security and privacy
This feature is the security sign-off.

## Risks to confirm
OQ-06 · OQ-07 · C8 · OQ-12 (adviser's answer before real applicants agree online).

## Human review checkpoints
- **Before sign-off:** walk the go-live checklist line by line; read every review report; do the restore yourself; confirm the DPIA and privacy notice are approved by Primeway.

## Done when
- [ ] Checklist signed off by Zak.
- [ ] Pilot branch go-live.

## Tests
Full suite, plus a manual header check and a restore drill.

## Code map
—

## Impact if changed
—

## Maintainer notes
`../../maintainer-guide/incident-response.md`, `deployment.md`, `backups-and-restore.md` must exist before launch.

## Change log
| Date | Change | PR |
| --- | --- | --- |
