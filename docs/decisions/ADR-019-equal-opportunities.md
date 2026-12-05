# ADR-019: Equal opportunities data kept apart

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F10, F19
- **Source:** `specs/project-context.md` §5 decision 19; AI spec §8

## Context
Equal opportunities data must not influence recruitment.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Optional, stored in its own table, never shown on the profile or used in decisions; aggregate reporting only.

## Why
UK GDPR and fair recruitment.

## Consequences
Never join `equal_opportunities` into profile queries. Own RLS policy.
