# ADR-010: Agreement rules under UK law

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F10, F11
- **Source:** `specs/project-context.md` §5 decision 10; AI spec §10a

## Context
An electronic agreement is valid when the person takes a clear, positive action, and must be provable later.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
The tick box is never pre-ticked; the dropdown has no default; the full wording is shown above the box. The record stores who (typed name, worker, DOB-checked link session), what (stored copy of the exact wording or document, version and hash), when (server time) and where (IP, browser). Records are insert-only; changed wording means a new agreement.

## Why
Clear, positive action and provable evidence.

## Consequences
Tests prove the box renders unticked and the server rejects submission without both answers. Whether a tick box is enough is OQ-12.
