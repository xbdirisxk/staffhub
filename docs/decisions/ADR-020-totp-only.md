# ADR-020: Two-factor by authenticator app only

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F3
- **Source:** `specs/project-context.md` §5 decision 20; AI spec §13

## Context
v2's prototype offered email codes.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
TOTP authenticator app only. An Admin resets lost devices.

## Why
Email codes are weaker.

## Consequences
Who else may reset, and the only-Admin case, is G14. Answered on 2026-12-05 by ADR-027: a Branch Manager may reset HR in their own branch.
