# Features

One doc per feature, grouped by phase. The list, order, dependencies and status of every feature are in `../roadmap.md`; this page explains how a feature is built and reviewed.

```
phase-1/F01 … F13   full docs: build from these
phase-2/F14 … F22   outlines: provisional, do not build
phase-3/F23 … F28   outlines: provisional, do not build
_TEMPLATE.md        copy for a new feature
```

## How a feature is built
Every feature goes through stages. Each stage ends with a **stop**: the next starts only when Zak gives the go-ahead (ADR-022).

| Stage | What is built | What Zak checks |
| --- | --- | --- |
| 0. Plan | Interview (goal, assumptions, up to 5 questions, risks), then a plan: files, tables, RLS policies, tests, docs, features affected. `architect` agent for anything structural | The plan, before any code. Any open question for this feature is answered or its default accepted |
| 1. UI | Screens and forms with made-up sample data. Validation runs in the browser. Nothing is saved. Every state shown: loading, empty, error, validation, locked, no permission | Look and behaviour in the browser against the prototype |
| 2. Server | Migrations (tables, RLS, grants, triggers), domain rules, permissions, server actions, with unit and RLS tests. Screens don't move. `db-rls-reviewer` after any database change | The logic, explained step by step in plain words |
| 3. Connect | Screens call the server; sample data removed; end-to-end tests. `security-reviewer` before the PR | The feature's "Done when" in the browser; the PR |

Foundation features with no screens (F1, F2, F9) skip stage 1 and 3 and are planned then built with tests.

**Rules for every stage**
- Lint, typecheck and tests pass before a stage is shown.
- Each stage is committed separately on the feature branch (`feat/f03-auth-access` style), after Zak's OK.
- The feature doc's status moves at each go-ahead: `not started` → `planned` → `UI approved` → `server approved` → `done`. Update `../roadmap.md` and `../status.md` too.
- When the last stage is approved, the branch reaches `main` by pull request (template in `.github/`).

## What every feature doc holds
See `_TEMPLATE.md`. The parts Zak asked for are in every doc: **Includes**, **Scenarios and edge cases**, **Security and privacy**, **Risks to confirm** (links to `../open-questions.md`), and **Human review checkpoints**.

## Rules for scenarios
Each scenario states the expected behaviour **from the spec**, with its section. If the spec does not say, the scenario says "Not specified" and links to an open question. Never fill the gap with a guess.

## Adding or changing a feature
Copy `_TEMPLATE.md` to `phase-N/FNN-short-name.md`, add it to `../roadmap.md`, and check the **Used by** list of every feature it depends on. When a feature changes, update its **Impact if changed** and re-check every feature under **Used by**.

## Shared foundations
`withUser()`, `can()`, RLS helpers, the audit trigger, soft delete, the `worker` and `document` tables, storage buckets, secure link machinery and the shared date-rule schemas. A change to any of them needs `architect` and `db-rls-reviewer` and a full test run.
