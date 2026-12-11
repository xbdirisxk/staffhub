# Roadmap

Every feature across the three phases, what it depends on, and its status. **No dates or estimates** (Zak's rule). Source: AI spec §2 and §15, `specs/project-context.md` §3–4.

**Status values:** `not started` · `planned` (plan approved) · `UI approved` · `server approved` · `done` · `blocked` (waiting on an open question). See `features/README.md` for what each step means. Update this table in the same change as the feature doc's status.

## Phase 1 — Foundation and recruitment

Goal: Primeway can recruit and onboard new carers in the system, in one pilot branch, with real data and full security.

Build order follows the milestones M1 to M12. A milestone may deliver part of a feature; the feature is `done` when every milestone it needs is done.

| Order | Milestone | Feature(s) delivered | Depends on | Status | Blocking questions |
| --- | --- | --- | --- | --- | --- |
| 1 | M1 tooling | [F1 Project setup and tooling](features/phase-1/F01-project-setup.md) | – | in progress (repo, hooks, Claude Code set up; M1 tooling not yet) | C5, C8 |
| 2 | M2 schema and RLS | [F2 Data and security core](features/phase-1/F02-data-security-core.md) | F1 | not started | C3, C5, G13, G18 |
| 3 | M3 auth | [F3 Auth and access](features/phase-1/F03-auth-access.md) | F2 | built, waiting for review (sign-in, user management, branch switcher, audit events) | G28, C9, G20, G24, G25 |
| 4 | M3 + M4 + M6 | [F4 Settings](features/phase-1/F04-settings.md) (branches in M3, document types in M4, courses in M6) | F3 | in progress (branches page built) | G8 |
| 5 | M4 profile and uploads | [F5 Worker profile and documents](features/phase-1/F05-worker-profile.md) | F3, F4, F9 (scan stubbed until M8, see C1) | not started | C1, OQ-05, G1, G2, G12, G13, G17 |
| 6 | M5 stages and date rules | [F6 Recruitment pipeline](features/phase-1/F06-recruitment-pipeline.md) | F5 | not started | OQ-04, C4, G3, G5, G6, G7 |
| 7 | M6 records | [F7 Induction, training, shadowing, competency](features/phase-1/F07-training-records.md) | F4, F5 | not started | G8, G9, G10 |
| 8 | M7 gates | [F8 Gates and compliance status](features/phase-1/F08-gates-compliance.md) | F6, F7 | not started | OQ-01, OQ-02, OQ-03, C6, G10, G11 |
| 9 | M8 worker service | [F9 Background worker](features/phase-1/F09-background-worker.md) | F2 | not started | OQ-10, C1 |
| 10 | M9 links | [F10 Applicant links, application, Pending review, email](features/phase-1/F10-applicant-links.md) | F5, F6, F9 | not started | OQ-05, OQ-06, OQ-12, C2, G2, G3, G4, G16 |
| 11 | M10 agreements | [F11 Agreements and paper signatures](features/phase-1/F11-agreements.md) | F5, F10 | not started | OQ-12, C2, C3, C4 |
| 12 | M11 dashboard | [F12 Dashboard, search, history, transfers](features/phase-1/F12-dashboard.md) | F2, F8 | not started | OQ-08, C3, G16 |
| 13 | M12 hardening | [F13 Hardening and beta launch](features/phase-1/F13-launch.md) | F1–F12 | not started | OQ-07, C8 |

## Phase 2 — Ongoing compliance (after beta hiring) — do not build yet

| Feature | Depends on | Status |
| --- | --- | --- |
| [F14 Renewals and reminders](features/phase-2/F14-renewals.md) | F8, F9, F10 | phase 2 |
| [F15 Training matrix](features/phase-2/F15-training-matrix.md) | F7 | phase 2 |
| [F16 Supervisions, appraisals, spot checks](features/phase-2/F16-supervisions.md) | F5 | phase 2 |
| [F17 Confidential notes and leavers](features/phase-2/F17-notes-leavers.md) | F5 | phase 2 |
| [F18 CQC worker file with one-click PDF](features/phase-2/F18-cqc-worker-file.md) | F6, F7, F8, F11 | phase 2 |
| [F19 Audit search, reports, CSV exports](features/phase-2/F19-audit-reports.md) | F2, F12 | phase 2 |
| [F20 Bin screen, restore, 30-day removal](features/phase-2/F20-bin.md) | F2, F9 | phase 2 |
| [F21 Three fixed templates](features/phase-2/F21-templates.md) | F5 | phase 2 |
| [F22 Staff data migration](features/phase-2/F22-migration.md) | F5–F8 | phase 2 |

## Phase 3 — After completion — do not build yet

| Feature | Depends on | Status |
| --- | --- | --- |
| [F23 Smart date reading](features/phase-3/F23-smart-dates.md) | F5, F10 | phase 3 |
| [F24 DBS scan with auto-deletion](features/phase-3/F24-dbs-scan.md) | F8, F9 | phase 3 |
| [F25 SMS and daily summary](features/phase-3/F25-sms-daily-summary.md) | F9, F10 | phase 3 |
| [F26 Template editor and settings screens](features/phase-3/F26-template-editor-settings.md) | F21 | phase 3 |
| [F27 E-signatures](features/phase-3/F27-e-signatures.md) | F10, F11 | phase 3 |
| [F28 AI assistant](features/phase-3/F28-ai-assistant.md) | all | phase 3 |

## Dependency graph

```mermaid
graph LR
  subgraph P1[Phase 1]
    F1[F1 Setup] --> F2[F2 Data and security core]
    F2 --> F3[F3 Auth and access]
    F2 --> F9[F9 Background worker]
    F3 --> F4[F4 Settings]
    F3 --> F5[F5 Worker profile]
    F4 --> F5
    F9 -.scan.-> F5
    F5 --> F6[F6 Pipeline]
    F4 --> F7[F7 Training records]
    F5 --> F7
    F6 --> F8[F8 Gates and status]
    F7 --> F8
    F5 --> F10[F10 Applicant links]
    F6 --> F10
    F9 --> F10
    F10 --> F11[F11 Agreements]
    F8 --> F12[F12 Dashboard]
    F12 --> F13[F13 Launch]
    F11 --> F13
  end
  subgraph P2[Phase 2]
    F14[F14 Renewals]
    F15[F15 Matrix]
    F16[F16 Supervisions]
    F17[F17 Notes and leavers]
    F18[F18 CQC file]
    F19[F19 Audit and reports]
    F20[F20 Bin]
    F21[F21 Templates]
    F22[F22 Migration]
  end
  subgraph P3[Phase 3]
    F23[F23 Smart dates]
    F24[F24 DBS scan]
    F25[F25 SMS and summary]
    F26[F26 Template editor]
    F27[F27 E-signatures]
    F28[F28 AI assistant]
  end
  F8 --> F14
  F9 --> F14
  F10 --> F14
  F7 --> F15
  F5 --> F16
  F5 --> F17
  F11 --> F18
  F8 --> F18
  F12 --> F19
  F9 --> F20
  F5 --> F21
  F8 --> F22
  F10 --> F23
  F9 --> F24
  F10 --> F25
  F21 --> F26
  F11 --> F27
```
The dotted line is C1: F5 needs F9 only for the virus scan, and runs with a stub until M8.

## Shared foundations
Planned once for the whole system; a change here affects everything and needs the `architect` and `db-rls-reviewer` agents and a full test run:
`withUser()`, `can()` and the role → permission map, RLS helper functions, the audit trigger, soft delete, the `worker` and `document` tables, the storage buckets, the secure link machinery, the shared date-rule schemas.

## Go-live prerequisites (non-code, tracked in F13)
DPIA · applicant privacy notice · retention periods (OQ-07) · email provider DPA (OQ-06) · restore test · Zak's sign-off.
