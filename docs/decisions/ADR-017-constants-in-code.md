# ADR-017: Constants in code

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F4, F9, F10, F26
- **Source:** `specs/project-context.md` §5 decision 17; AI spec §10, §13

## Context
v2 had settings screens for link expiry, lockout and reminders.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Link expiry (3 days), lockout (5 attempts), upload limit (10 MB), idle timeout (30 min) and stage target times are constants in code. Only courses and document types are stored in the database.

## Why
Fewer screens in Phase 1.

## Consequences
Changing a constant needs a code change and deploy. Settings screens are F26. See `domain/constants.md`.

Later change: the idle timeout became 12 hours on 2026-12-05 (ADR-026). The rest of this decision stands.
