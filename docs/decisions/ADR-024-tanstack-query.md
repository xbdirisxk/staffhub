# ADR-024: TanStack Query for data in Client Components

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** all with screens, F3 first
- **Source:** Zak, in the auth planning thread

## Context
The spec listed React Query (TanStack Query) as "do not add". Zak says that rule was not his choice and there is no reason not to use it. CareHub's sign-in screens call their server actions through TanStack Query, and StaffHub copies them.

## Options considered
1. **No TanStack Query** — rewrite CareHub's hooks with React's `useTransition`. More code to change, and the docs ban would stay.
2. **Allow TanStack Query** — copy CareHub's hooks and provider as they are.

## Decision
Option 2. Client Components read through `useQuery` calling a route handler and save through `useMutation` calling a server action, in the feature's `hooks.ts`.

## Why
Less to rewrite, the same pattern as CareHub, and Zak prefers it.

## Consequences
- Server actions and route handlers still do every check (session, `aal2`, branch, `can()`, Zod, `withUser()`). TanStack Query is only how the browser calls them.
- Route handlers that return personal data send `Cache-Control: no-store`.
- After sign-in, sign-out and a branch switch the query cache is cleared, so one person never sees data cached for another on the same browser.
- Data the browser caches is personal data: do not persist the cache to storage.
