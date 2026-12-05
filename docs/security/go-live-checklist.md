# Go-live checklist (F13, milestone M12)

Zak signs this off before the pilot branch enters real data.

## Code and configuration
- [ ] `security-reviewer` run over every route and action; findings fixed.
- [ ] Security headers checked on staff and link pages (CSP nonce, HSTS, frame-ancestors none, referrer policies, permissions policy).
- [ ] Dependency audit clean or accepted in writing.
- [ ] Public sign-up disabled; MFA enforced; idle and absolute timeouts work.
- [ ] Data API off for app tables; `anon` has no access.
- [ ] Service-role key and privileged URL only in the worker's settings.
- [ ] Sentry scrubbing verified with a test error.
- [ ] ClamAV signatures updating; EICAR test passes in production-like staging.

## Data and backups
- [ ] Supabase Pro daily backups on; file backup to Spaces running.
- [ ] Restore test done (database and a sample file) and written up.
- [ ] Production in London; Primeway owns every account, the domain, the repo and the data.

## Legal and process
- [ ] DPIA approved.
- [ ] Applicant privacy notice live on link pages.
- [ ] Retention periods agreed (OQ-07).
- [ ] Email provider DPA signed (OQ-06).
- [ ] Employment adviser's answer on the tick box (OQ-12).
- [ ] Incident response and support runbooks written.
- [ ] Pilot branch users invited and enrolled in 2FA.
