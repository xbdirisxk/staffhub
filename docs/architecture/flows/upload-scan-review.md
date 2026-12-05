# Upload → scan → review

Features F5 (staff upload), F9 (scan), F10 (applicant upload and Pending review). Source: AI spec §10–12.

```mermaid
stateDiagram-v2
  [*] --> PENDING_SCAN: server checks type by magic bytes, 10 MB, random path, signed upload URL to quarantine
  PENDING_SCAN --> PENDING_REVIEW: clamd clean, moved to documents bucket
  PENDING_SCAN --> INFECTED: clamd infected, object deleted, staff notified, FILE_INFECTED audited
  PENDING_REVIEW --> APPROVED: staff approve, dates validated by date rules
  PENDING_REVIEW --> REJECTED: staff reject with reason, optional new link
```
- Nothing can be viewed or downloaded until it is scanned clean. Until F9 exists the scan is stubbed and files stay unviewable (C1).
- Staff view and download through a server-made signed URL of 60 seconds or less, audited as `DOCUMENT_VIEWED` / `DOCUMENT_DOWNLOADED`, with `Content-Disposition` set; untrusted HTML or SVG is never rendered inline.
- Approving updates the profile, stage evidence and so the computed status.
