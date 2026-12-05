# ADR-009: E-signatures move to Phase 3; paper route permanent

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F11, F21, F27
- **Source:** `specs/project-context.md` §5 decision 9; AI spec §10a

## Context
v2 had e-signatures in Phase 2 with the templates.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Phase 1: online agreement (tick box and dropdown) for declarations and policy acknowledgements; offer letter and contract signed on paper, scanned and uploaded by staff. Built-in e-signatures in Phase 3. The paper route stays permanently.

## Why
E-signatures would slow Phase 1.

## Consequences
`signature_method` includes `E_SIGNATURE` but it is unreachable in Phase 1 code. Stage 10 completes from an approved scanned contract (see C4).
