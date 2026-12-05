# F10: Applicant links, application form, Pending review and email

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | not started | M9 | §10, §10a (declaration, see C2), §11, readable §10, §12 | F5, F6, F9 | F11, F14, F23, F25, F27 |

## Purpose
Let applicants apply and send documents from their phone without an account, safely, with everything waiting for staff approval before it reaches the official record. This is the biggest security surface in the system.

## Includes
- Create link (name, DOB, phone, email required); purposes `APPLICATION` and `DOCUMENT_REQUEST`; resend (new token), cancel, custom expiry.
- Email with first name and link only, through `lib/email`.
- `/l/[token]`: privacy notice first, DOB gate, link session cookie, autosaving draft.
- Application form (4 steps in the prototype; questions: G4), health declaration, optional equal opportunities kept apart, uploads.
- Application declaration (online agreement) at the end — built here per C2.
- Staff entry path with the same schemas and review rules.
- Pending review queue per branch: approve (with dates where the type needs them) or reject (reason; optional new link).
- Locked-link alerts and notification bell items.

## Excludes
Policy acknowledgements and paper signatures (F11). Automatic document requests (F14). SMS (F25).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Send, resend, cancel a link | ✓ | ✓ | ✓ | `link.send`, `link.cancel` |
| Approve or reject in Pending review | ✓ | ✓ | ✓ | `review.decide` |
| Applicant | own draft and uploads only, through the link session | | | – |

## How it works
`../../architecture/flows/applicant-link.md`, `../../architecture/flows/upload-scan-review.md`, `../../architecture/flows/agreement.md`.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | 5 wrong DOBs | Link `LOCKED`, branch notified, audited | §10, M9 |
| 2 | Expired or cancelled token | Refused, with a neutral page | §10, M9 |
| 3 | Resend | New token; old one refused | §10 |
| 4 | Guessing tokens | 32 random bytes; only sha256 stored; rate limits per link and IP | §10 |
| 5 | Link forwarded to someone else | DOB gate; session cookie bound to the link | §10 |
| 6 | Applicant leaves and returns | Draft restored; tick box **not** restored | §10, §10a |
| 7 | Submit without ticking or choosing | Server rejects | §10a |
| 8 | Applicant tries to see official record data | Never shown; only their own unsubmitted draft | §10 |
| 9 | Person has no email | Staff entry path | ADR-014 |
| 10 | Upload while link session expires | Not specified — draft kept, upload must be retried (confirm) | gap |
| 11 | Same person sent two links | Not specified — ask | gap |
| 12 | Worker record at link creation; never returns | G2 | G2 |
| 13 | When stage 1 completes | G3 | G3 |
| 14 | Who gets alerts | G16 | G16 |
| 15 | iPhone HEIC photo | Refused for now; helpful message | OQ-05 |
| 16 | Search engine or referrer leak | `noindex`, `no-referrer`, no third-party scripts, strict CSP | §10 |
| 17 | Rejected upload | Reason required; optional new document request link | §11 |

## Data and RLS
`secure_link`, `link_attempt`, `application_form`, `health_declaration` (sensitive), `equal_opportunities` (sensitive, never joined), `document`, `agreement`, `notification`. How link pages reach the database without a staff identity: decide in the architecture session (`../../architecture/rls-matrix.md` "Open"). Audit: `LINK_SENT`, `LINK_OPENED`, `LINK_DOB_FAILED`, `LINK_LOCKED`, `AGREEMENT_RECORDED`.

## Security and privacy
Token hashing and constant-time compare (`crypto.timingSafeEqual`); `__Host-` cookie, `Secure`, `HttpOnly`, `SameSite=Strict`, 30-min sliding, never past link expiry; DOB and upload rate limits in Postgres; tokens never logged or in Sentry; email bodies hold first name only; privacy notice before first input; health data special category. Applicant pages must pass a phone-viewport E2E.

## Risks to confirm
OQ-05 · OQ-06 · OQ-12 · C2 · C4 · G2 · G3 · G4 · G16 · gaps 10, 11. Privacy notice wording and DPIA are F13 prerequisites.

## Human review checkpoints
- **Plan:** answer G2, G3, G4; the link-session design and how it reaches the database.
- **UI:** link pages on a real phone; privacy notice placement; unticked box and empty dropdown.
- **Server:** Claude explains token creation, hashing, DOB compare, lockout, rate limits; read `security-reviewer`'s report.
- **Connect / before merge:** run the full applicant journey on a phone; lock a link with 5 wrong DOBs; try an expired link.

## Done when
- [ ] E2E on mobile viewport: full applicant journey.
- [ ] 5 wrong DOBs lock the link.
- [ ] Expired and cancelled tokens are refused.
- [ ] Pending review approve and reject work and update the profile.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | token, expiry, lockout, rate limit rules; Zod schemas |
| RLS / access | link session reaches only its own draft and uploads |
| E2E (phone) | scenarios 1–3, 6–7, full journey |

## Code map
To fill in.

## Impact if changed
The link machinery is a shared foundation: F14 (automatic requests), F25 (SMS), F27 (signature links) reuse it. Changing the application schema affects staff entry and Pending review.

## Maintainer notes
Support: unlock or resend a locked link; check the mail provider when emails don't arrive.

## Change log
| Date | Change | PR |
| --- | --- | --- |
