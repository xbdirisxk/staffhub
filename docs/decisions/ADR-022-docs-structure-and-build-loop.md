# ADR-022: Docs structure and the feature build loop

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** all

## Context
Zak builds alone with Claude Code and must understand every change. Each session starts without the last one's memory, so the docs have to carry everything. The CareHub project showed that briefs written before code, a live status per feature and stops for review keep work small and explainable.

## Options considered
1. **Keep the skeleton and fill it as features are built** — less up-front work, but Claude Code has no full picture and open questions are scattered.
2. **Write the full docs set now** (overview, roadmap, status, open questions, domain rules, architecture, ADRs, a doc for every feature), and keep it current with each change.

## Decision
Option 2, with the structure in `docs/README.md`. Every feature is built in stages with a stop after each: plan → UI with sample data → server → connect (`features/README.md`). Features (F1–F28) are the units of the docs; milestones (M1–M12) are the Phase 1 build order. Each settled decision is its own ADR. All undecided items live in `open-questions.md`.

## Why
Clear review points for Zak at each stage; one place for every open question; Claude Code can find any rule from a short reading order.

## Consequences
Every change updates its feature doc, `roadmap.md` and `status.md` in the same change. The milestone's "done when" test is part of each feature's acceptance criteria. Revisit if the stage stops slow down simple features more than they help.
