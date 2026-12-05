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
| Business rules (stages, dates, gates, status) | `src/lib/domain/`, pure TS, unit-tested beside the file |
| Permissions | `src/lib/permissions.ts` (`can()`), tested for every key × role |
| Validation (incl. date rules) | `src/lib/validation/`, shared by form and server |
| Database access | `withUser()` only. Privileged client: worker and scripts only |
| Email | `src/lib/email/` interface; provider behind it |
| Pages, layouts, server actions | `src/app/` |
| UI components | `src/components/` (shadcn/ui), tokens from the prototype |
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
- [ ] M1: lint rule for the privileged client, test layout, design tokens.
- [ ] M2: migration file pattern, RLS test helper, seed.
- [ ] M3: the action wrapper (session → aal2 → branch → can → Zod → withUser), with one worked example.
