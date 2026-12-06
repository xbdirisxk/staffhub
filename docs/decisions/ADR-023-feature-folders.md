# ADR-023: Code in one folder per feature

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** all
- **Source:** Zak, in the auth planning thread

## Context
The first layout split code by kind: business rules in `src/lib/domain/`, Zod schemas in `src/lib/validation/`, screens in `src/components/`, actions in `src/app/`. To change one feature, Zak had to look in four places. CareHub, Primeway's other app, keeps each feature in one folder and Zak finds that easier to work in.

## Options considered
1. **Split by kind** (`lib/domain`, `lib/validation`, `components`, `app`) — what the docs said first. One feature is spread across several folders.
2. **One folder per feature**, `src/features/<feature>/`, with shared pieces outside it — CareHub's layout. A feature's code is found in one place. Copying code from CareHub keeps its paths.

## Decision
Option 2. Each feature has `src/features/<feature>/` holding its `schema.ts` (Zod, shared by forms and server), its business rule files with tests beside them, `data.ts` (reads through `withUser()`), `actions/` (one server action per file), `hooks.ts` (TanStack Query) and `components/`. Shared code stays outside: `src/components/ui/`, `src/components/form/`, `src/lib/db/`, `src/lib/supabase/`, `src/lib/actions/`, `src/lib/email/` and `src/lib/permissions.ts`. Pages in `src/app/` stay thin.

## Why
Zak wants to find each feature's code easily, and it matches CareHub, which the auth code is copied from.

## Consequences
- Business rules are still plain TypeScript with unit tests, never in pages or components; they now sit in the feature's folder.
- `can()` stays in `src/lib/permissions.ts` because every feature uses it.
- Each feature doc's **Code map** names its folder.
- A rule used by two features lives in the feature that owns it; the other imports it. If that gets awkward, revisit.
