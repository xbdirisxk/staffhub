# ADR-007: Compliance status is calculated when read

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F8, F12, F14
- **Source:** `specs/project-context.md` §5 decision 7; AI spec §6.5

## Context
v2 recalculated status in a daily job.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Compliance status is computed when read from stages, gates and expiry dates, never stored.

## Why
It is never out of date, and no nightly job is needed.

## Consequences
One TypeScript function and one SQL function/view must agree; a test checks they do on the same fixtures.
