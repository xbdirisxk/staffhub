# ADR-013: No DBS certificate copy in Phases 1–2

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F6, F24
- **Source:** `specs/project-context.md` §5 decision 13; AI spec §8

## Context
v2 stored the scan until Gate 2, then deleted it.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Only the DBS certificate details are recorded; no scan is stored until Phase 3.

## Why
Less sensitive data held.

## Consequences
`dbs_record` has no file column in Phase 1. No screen offers a DBS upload.
