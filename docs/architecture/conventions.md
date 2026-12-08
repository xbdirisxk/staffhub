# Code conventions

Rules Claude Code follows when writing StaffHub code. The spec and `CLAUDE.md` set the rules; the concrete patterns (file names, helper names, a worked example) are added here during M1–M3 and must then be copied, not reinvented.

## Writing for Zak
- Plain code a self-taught developer can read and change: clear full names, early returns, simple `if` statements, no clever one-liners or nested ternaries.
- No abstraction until the same code exists three times. No advanced TypeScript in feature code; take types from Zod schemas or Prisma.
- Comments say **why**, in plain English. The code says what.
- Use the framework's documented way first. Next.js here has breaking changes: read the guide in `node_modules/next/dist/docs/` before writing Next.js code (`AGENTS.md`).

## Where code goes
| Kind | Place |
| --- | --- |
| A feature's code | `src/features/<feature>/`: everything the feature owns, so it is found in one place (ADR-023) |
| Business rules (stages, dates, gates, status) | plain TS files in the feature's folder, unit-tested beside the file |
| Validation (incl. date rules) | the feature's `schema.ts`, shared by form and server |
| Server actions | the feature's `actions/`, one action per file |
| Reads for screens | the feature's `data.ts` (server) and `hooks.ts` (TanStack Query in Client Components, ADR-024) |
| Permissions | `src/lib/permissions.ts` (`can()`), shared by every feature, tested for every key × role |
| Database access | `withUser()` only. Privileged client: worker and scripts only |
| Email | `src/lib/email/` interface; provider behind it |
| Pages and layouts | `src/app/`, thin: they render the feature's components |
| A feature's own UI | the feature's `components/` |
| Shared UI components | `src/components/ui/` (shadcn/ui) and `src/components/form/`, tokens from the prototype |
| Background jobs | `worker/` |
| SQL (RLS, grants, triggers, views) | migrations folder decided in C5 |

## Server actions and route handlers (public endpoints)
Every one, in this order: verify session on the server → require `aal2` → resolve and check branch → `can()` → Zod parse → `withUser()`. Return friendly errors; never echo personal data; never log it.

## Data rules
- Every table: RLS, soft delete, audit trigger. No hard deletes from the app.
- Compliance status and stage state are worked out on read, never stored.
- Agreement tick boxes never default to ticked; dropdowns have no default; the server rejects without both.
- Dates: `date` type, Europe/London, displayed `dd MMM yyyy`.

## UI
- Staff screens desktop-first (min 1024 px); link pages mobile-first.
- Follow the prototype; British English, sentence case. Prototype sample values are illustration only.
- Show every state: loading, empty, error, validation, locked, permission denied.
- Translate the prototype CSS into Tailwind tokens + shadcn; do not ship its single-file router.

## Tests ship with the change
Unit tests for every rule; RLS tests for every table change; Playwright for each milestone's "done when". Synthetic data only. A bug fix starts with a failing test.

## Patterns to add (fill in as built)
- [x] M1 (part): test layout (`*.test.ts` beside the file, `vitest.config.mts`), design tokens (`src/app/globals.css`, sizes in rem because the root font size is 90%), shadcn/ui style `base-nova`, Prettier with defaults.
- [x] Server actions are built with `createAction` (`src/lib/actions/`) and return `{ ok: true, data }` or `{ ok: false, error, fieldErrors }`. Throw `ActionError` for a problem the person can fix. Anything else is logged by name only, never with its message, because messages can hold personal data.
- [ ] M1 (rest): lint rule for the privileged client.
- [ ] M2: migration file pattern, RLS test helper, seed.
- [ ] M3: the action wrapper (session → aal2 → branch → can → Zod → withUser), with one worked example.
