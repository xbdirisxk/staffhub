# Applicant link

Feature F10. Source: AI spec §10, readable spec §10.

```mermaid
sequenceDiagram
  actor S as Staff
  participant App
  participant DB as Postgres
  actor P as Applicant (phone)
  S->>App: create link (name, DOB, phone, email)
  App->>DB: secure_link (sha256 of 32-byte token), expires in 3 days
  App-->>P: email: first name + link only
  P->>App: open /l/token
  App->>P: privacy notice + DOB check
  P->>App: DOB (constant-time compare)
  alt wrong 5 times
    App->>DB: status LOCKED, notify branch, audit
  else correct
    App->>P: __Host- cookie bound to link, 30 min sliding
    P->>App: form steps, autosave own draft, uploads
    P->>App: declaration: unticked box + no-default dropdown
    App->>DB: agreement row, application submitted
    App->>DB: Pending review item
  end
```
- One link = one person + one purpose. Resend issues a new token and kills the old. Cancel supported. Expiry job every 15 minutes (F9).
- Rate limit DOB attempts and uploads per link and per IP (Postgres counters, no Redis).
- The link session reads and writes only its own draft and uploads; it never shows official-record data.
- Link pages: no third-party scripts, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, strict CSP.
- Open: G2 (worker row at link time), G3 (when stage 1 completes), G4 (form questions).
