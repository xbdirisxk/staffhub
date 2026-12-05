# ADR-006: All security, schema and RLS rules are built in Phase 1

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F2, all
- **Source:** `specs/project-context.md` §5 decision 6; AI spec §0, §2

## Context
v2 had parts of the audit trail and bin later.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
All security, the schema and RLS are built in Phase 1, including the audit trail (database triggers), soft delete columns, link security and virus scanning.

## Why
Security can't be added later, and the Phase 1 beta uses real data.

## Consequences
Every Phase 1 milestone ships with its permission checks, RLS policies, audit coverage and tests. Phase 2 and 3 features may add screens but never weaken these.
