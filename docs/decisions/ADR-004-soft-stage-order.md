# ADR-004: Soft stage order: only data dependencies are locked

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F6, F8
- **Source:** `specs/project-context.md` §5 decision 3; AI spec §6.2

## Context
v2 enforced a strict order: no stage before the stages it depends on.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Only stages that need another stage's data are locked: 2←1, 3←2, 5←4, 9←8, 10←3, 13←Gate 1, 14←related training, 15←all Gate 2 items, 16←Gate 2. Everything else may be done in any order.

## Why
Office staff can work in parallel while waiting on referees or DBS.

## Consequences
The safety rule lives in the gates, which stay strict (ADR-005). Date rules still apply whenever both dates exist. Dependencies are enforced on the server.
