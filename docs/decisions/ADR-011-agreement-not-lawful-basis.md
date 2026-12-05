# ADR-011: The agreement is not the UK GDPR lawful basis

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F10, F11, F13
- **Source:** `specs/project-context.md` §5 decision 11; AI spec §10a

## Context
Consent-style agreements can be withdrawn.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
The online agreement is not the lawful basis for processing staff data; the basis is the employment contract and legal obligations.

## Why
Withdrawing an agreement must not delete records the law requires.

## Consequences
Never wire the agreement to data deletion. The privacy notice and DPIA must state the real lawful basis.
