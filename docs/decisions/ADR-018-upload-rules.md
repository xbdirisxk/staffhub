# ADR-018: Upload rules

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F5, F9, F10
- **Source:** `specs/project-context.md` §5 decision 18; AI spec §10

## Context
The public upload page is the biggest risk in the system.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
JPEG, PNG or PDF, 10 MB, checked by content (magic bytes), quarantine bucket, ClamAV scan before anyone can open them, signed URLs of 60 seconds or less.

## Why
Malicious files never reach staff.

## Consequences
No file is viewable until F9's scan exists. HEIC is OQ-05.
