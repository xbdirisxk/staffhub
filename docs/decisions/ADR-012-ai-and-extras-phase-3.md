# ADR-012: AI and other extras are Phase 3

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F23–F28
- **Source:** `specs/project-context.md` §5 decision 12; AI spec §2

## Context
v2 had smart date reading in Phase 1 and SMS, daily summary in Phase 2.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
AI features, smart date reading, DBS scans, SMS, the daily summary, the template editor and settings screens are Phase 3.

## Why
Lower cost for a solo build, and a privacy gain: no ID images go to AI providers.

## Consequences
Staff type dates by hand. Phase 1 screens show no AI-suggested fields. The AI design is reviewed again before Phase 3, with health, DBS and confidential data hidden by default.
