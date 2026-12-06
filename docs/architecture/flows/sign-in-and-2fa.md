# Sign-in and two-step

Feature F3. Source: AI spec §13.

```mermaid
sequenceDiagram
  actor A as Admin, or Branch Manager for HR
  actor U as New user
  participant App
  participant Auth as Supabase Auth
  A->>App: invite (name, email, role, branch)
  App->>Auth: create invite
  Auth-->>U: invitation email (through Resend, ADR-028)
  U->>App: set password (min 12, breached check)
  U->>App: enrol TOTP (forced on first login)
  U->>App: later: email + password
  App->>U: TOTP code required
  U->>App: code → session at aal2
  Note over App: every protected route needs aal2; idle 12 h (ADR-026); absolute 12 h (OQ-11)
```
- Invite-only; public sign-up disabled.
- Authenticator app (TOTP) only; no email codes. A lost device is reset by an Admin, or by a Branch Manager for HR in their own branch (ADR-027).
- Logged: `LOGIN`, `LOGIN_FAILED`, `MFA_ENROLLED`.
- After idle sign-out the user signs in again; nothing promises saved drafts (C9).
