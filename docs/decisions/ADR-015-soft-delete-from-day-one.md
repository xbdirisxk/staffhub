# ADR-015: Soft delete in the schema from day one; bin screen in Phase 2

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F2, F20
- **Source:** `specs/project-context.md` §5 decision 15; AI spec §8, §16

## Context
v2 had the full bin screen in Phase 1.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Every deletable table has `deleted_at` and `deleted_by` from Phase 1. The bin screen, restore and 30-day removal are Phase 2.

## Why
Soft delete is hard to retrofit.

## Consequences
RLS hides deleted rows. No delete grant to the app. How mistakes are undone before Phase 2 is G13.
