# ADR-005: Stage colours, and gates stay strict

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F6, F8
- **Source:** `specs/project-context.md` §5 decision 4; AI spec §6.3, §6.4

## Context
Without a clear colour rule, an onboarding list turns red just because work is under way.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Grey not started, amber in progress or waiting, red only when overdue or failed, green complete, plus a locked style. Gates cannot be overridden.

## Why
Red stays meaningful. The CQC safety rule lives in the gates.

## Consequences
Target times decide when amber becomes red (OQ-04). Gate checks run on the server in the approval transaction.
