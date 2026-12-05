# Constants

Fixed values kept in code in Phase 1 (ADR-017). Only training courses and document types are stored in the database. Settings screens for some of these are Phase 3 (F26). Each constant lives in the `constants.ts` of the feature that owns it (for example `src/features/auth/constants.ts`), so each has one home, and this table lists them all.

| Constant | Value | Source | Open? |
| --- | --- | --- | --- |
| `LINK_EXPIRY_DAYS` | 3 (sender may choose another) | §10 | |
| `MAX_DOB_ATTEMPTS` | 5, then link `LOCKED` | §10 | |
| Link session lifetime | 30 min sliding, never beyond link expiry | §10 | |
| Upload size limit | 10 MB per file | §10 | |
| Upload types | `application/pdf`, `image/jpeg`, `image/png` | §10 | HEIC: OQ-05 |
| Signed URL lifetime | ≤ 60 seconds | §10 | |
| `IDLE_TIMEOUT_MINUTES` | 720 (12 hours) | §13, ADR-026 | Supabase's own inactivity timeout is 10 minutes longer (12 h 10 min) |
| Absolute session length | 12 hours | §13 | OQ-11 |
| Password minimum | 12 characters, breached-password check if available | §13 | |
| `TARGET_DAYS` | references 14, DBS 28, others none | §6.3 | OQ-04 |
| `ALLOW_DBS_ADULT_FIRST_FOR_GATE1` | false | §6.4 | OQ-02 |
| Override reason minimum | 10 characters | §6.6 | |
| `expire-links` job | every 15 minutes | §12 | |
| `backup-files` job | weekly, Sunday 02:00 Europe/London, keep last 4 | §12 | OQ-10 |
| Expiry reminders (Phase 2) | 60 and 30 days by default | readable §12 | |
| Bin removal (Phase 2) | 30 days | §2 | |
