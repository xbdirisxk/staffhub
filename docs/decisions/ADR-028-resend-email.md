# ADR-028: Resend for email

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** F3, F10
- **Source:** Zak, in the auth planning thread (answers OQ-06)

## Context
The email provider was open (OQ-06): UK or EU processing with a DPA was the requirement. Invitation and password reset emails are sent by Supabase Auth, which needs an SMTP provider for real use. CareHub uses Resend.

## Options considered
1. **Resend** — as CareHub; one provider for both apps; simple SMTP set-up in Supabase. Keeps its logs in the US.
2. **Another provider with UK or EU processing** — closer to the spec's wish; a second provider to set up.

## Decision
Resend. Supabase Auth sends invitations and password resets through Resend's SMTP. App emails (links, alerts) go through `src/lib/email/`, with Resend behind it.

## Why
Zak's choice: the same provider as CareHub.

## Consequences
- Sign the Resend DPA before go-live and list Resend as a processor, with its US logs, in the DPIA (C8). Sending to the US is a restricted transfer under UK GDPR: confirm the safeguard (UK IDTA, or the UK Extension to the Data Privacy Framework).
- Click and open tracking are off for the sending domain, so invite, reset and applicant-link tokens never pass through Resend's tracking links.
- Emails carry a first name and a link only, never health, DBS or other sensitive data.
- The sending domain must be verified (SPF and DKIM) before real emails go out. Until then Supabase's built-in mailer only reaches the Supabase team.
