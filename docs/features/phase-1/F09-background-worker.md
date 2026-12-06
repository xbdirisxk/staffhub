# F9: Background worker

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M8 | §12, §10 (scan) | F2 | F5, F10, F14, F20, F24, F25 |

## Purpose
Jobs that must not run in the web app: virus scanning, link expiry and file backups, with the privileged credentials kept out of the web app.

## Includes
| Job | Schedule |
| --- | --- |
| `scan-upload` | on enqueue after each upload: clamd → clean moves to `documents` and `PENDING_REVIEW`; infected deletes object, `INFECTED`, notifies staff, audits `FILE_INFECTED` |
| `expire-links` | every 15 minutes |
| `backup-files` | weekly, Sunday 02:00 Europe/London; copy both buckets to Spaces; keep last 4 (OQ-10) |

- pg-boss in the same Postgres, singleton scheduling, retries.
- ClamAV (clamd) with `freshclam` updates; worker sized for about 1.5–2 GB RAM.
- Replaces the F5 scan stub (C1).

## Excludes
Reminders and purges (F14, F20). SMS and summary (F25).

## Who can do what
No user actions. Runs as `WORKER_JOB` in the audit log.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | EICAR test file uploaded | Rejected as infected, never viewable | M8 |
| 2 | clamd down or signatures stale | Not specified — file must stay `PENDING_SCAN` (never fail open); alert staff/maintainer — confirm | gap |
| 3 | Job fails mid-move | pg-boss retries; no file is both lost and marked clean | §12 |
| 4 | Two worker instances | Singleton scheduling stops duplicate scheduled jobs | §12 |
| 5 | Backup restore | Sample file restores from Spaces | M8 |
| 6 | Weekly backup loses up to a week of files | Accepted unless OQ-10 says daily | OQ-10 |
| 7 | Encrypted or password-protected PDF | Not specified — ask | gap |

## Data and RLS
Uses the privileged client (bypasses RLS) — so every query must scope by id carefully. Writes `document`, `secure_link`, `notification`, `audit_log`.

## Security and privacy
Holds the service-role key and privileged URL. The web app never holds the privileged URL, and uses the secret key only for Supabase Auth admin calls (ADR-025). Spaces bucket private, London. No personal data in job logs.

## Risks to confirm
OQ-10 · C1 · gaps 2, 7.

## Human review checkpoints
- **Plan:** deployment shape on DigitalOcean; sizing; which secrets it holds.
- **Build:** watch the EICAR test; do a restore yourself.
- **Before merge:** `security-reviewer` on secrets handling.

## Done when
- [ ] EICAR test file is rejected and never viewable.
- [ ] Backup restores a sample file.
- [ ] Links expire on schedule.

## Tests
| Type | What it proves |
| --- | --- |
| Integration | scan clean/infected; expire-links; backup and restore |

## Code map
To fill in: `worker/`.

## Impact if changed
Upload statuses affect F5, F10, F8. Backup changes affect the restore runbook.

## Maintainer notes
`../../maintainer-guide/backups-and-restore.md` (before beta).

## Change log
| Date | Change | PR |
| --- | --- | --- |
