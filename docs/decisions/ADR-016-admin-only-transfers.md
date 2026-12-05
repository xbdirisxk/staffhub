# ADR-016: Branch transfers are an Admin-only action

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F12
- **Source:** `specs/project-context.md` §5 decision 16; AI spec §5

## Context
v2 had a transfer workflow with CQC steps.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Only Admin transfers a worker; it is logged with a reason and sets a review flag for the receiving branch.

## Why
Simple. CQC steps can be added later as a checklist (OQ-08).

## Consequences
How rows that cannot be updated are handled is C3.
