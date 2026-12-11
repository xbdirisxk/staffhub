@AGENTS.md

# Primeway StaffHub — instructions for Claude Code

## What this project is
Staff recruitment and compliance web app for Primeway Care, a UK domiciliary care company. It keeps carers CQC-ready (Regulations 18 and 19) and holds special category data (health, DBS) under UK GDPR. Separate from CareHub, Primeway's client system.

- **Source of truth:** `docs/specs/staffhub-spec-v3-ai.md` (build spec). Human version: `docs/specs/staffhub-spec-v3.md`. One-page summary: `docs/overview.md`.
- **Before any task, read:** `docs/status.md`, `docs/open-questions.md`, the feature's doc in `docs/features/phase-N/`, and the domain, architecture and decision docs it links to. `docs/README.md` maps every doc.
- If the code, the docs and the spec disagree, **stop and ask** — do not pick one silently.
- Build **Phase 1 only** unless told otherwise. Items marked TBC in the spec, and every item in `docs/open-questions.md`, are open: ask, or use the default written there and leave a `// TBC: <id>` comment. Never decide silently, and never invent a requirement: add a new question to `docs/open-questions.md` instead.

## Who you are working with
Zak builds this alone with you. He is a self-taught TypeScript/Next.js developer: strong on frontend, knows backend concepts but not in depth. He must be able to explain every change before it is committed.
- Before writing code, explain the approach and how it works in 2–3 short paragraphs, then give complete, working code.
- Explain backend, database, RLS and security decisions in plain words: what, why, and what would go wrong otherwise.
- Keep changes small and reviewable (one 2–3 hour session or less).
- Stay in the React/Next.js ecosystem. Do not add new languages or frameworks, Drizzle, AWS, analytics or third-party scripts. Vercel hosts the app only during development and production tests, then it moves to DigitalOcean (ADR-029). TanStack Query is allowed for data in Client Components (ADR-024).
- Library choices in the docs are a starting point, not fixed rules: some were Claude's choices, not Zak's. If another library would clearly help, propose it to Zak instead of working around it. This does not loosen the architecture, security and privacy rules below, or the "do not add" list.
- British English, sentence case in UI text and docs.

## How every task runs
1. **Plan mode first** for anything bigger than a one-line fix.
2. **Interview before planning:** restate the goal, list your assumptions, ask up to 5 questions about real unknowns, and flag security or privacy risks.
3. **Plan contents:** files to change, tables and RLS policies affected, tests to add, docs to update, and which features are affected (check `docs/features/README.md`).
4. Implement only after Zak approves the plan, in the stages in `docs/features/README.md` (plan → UI with sample data → server → connect), stopping for Zak's go-ahead after each. Tests ship with the change, never later.
5. Before saying "done": `npm run lint`, `npm run typecheck`, `npm test` all pass (commands are listed below once set up).
6. **Use the agents:**
   - `architect` — before any feature, structural change, new library or cross-feature change.
   - `db-rls-reviewer` — after any change to `prisma/`, `supabase/`, `src/lib/db/` or anything touching tables, policies, grants or triggers.
   - `security-reviewer` — before every pull request, and after changes to auth, server actions, route handlers, links, uploads, storage, email or config.
7. Update the docs (rules below). Record any decision with trade-offs as an ADR in `docs/decisions/`, and any answered open question in `docs/open-questions.md` and `docs/changelog.md`.
8. **End of session:** append a short entry to `docs/progress.md` (done, next, open questions) and update `docs/status.md`.

## Git rules
- **Never commit or push to `main`.** Work on a branch: `feat/…`, `fix/…`, `chore/…`, `docs/…`, `test/…`.
- Commit or push only when Zak asks. Conventional commit messages (`feat: …`, `fix: …`). One logical change per commit.
- Changes reach `main` only through a pull request using `.github/pull_request_template.md`.
- Never force-push, never skip hooks (`--no-verify`), never rewrite `main`'s history.

## Architecture rules (do not break)
- The web app reaches the database **only through `withUser()`** (`src/lib/db/with-user.ts`), which runs each query as the signed-in user so RLS applies. The privileged Prisma client is for the worker and scripts only; ESLint blocks it elsewhere.
- Each feature's code lives in its own folder, `src/features/<feature>/` (ADR-023). Its business rules (stage dependencies, date rules, gates, compliance status) are plain TypeScript files there, with unit tests beside them. Permissions live in `src/lib/permissions.ts`. No business rules inside pages or components.
- Every server action and route handler: verify the session on the server, require MFA (`aal2`), confirm the user's assignment to the current branch, call `can()`, validate input with Zod. Server actions are public endpoints — treat them that way.
- The browser never talks to the database or storage directly. Supabase's Data API stays off for app tables.
- Every table: RLS enabled, soft delete (`deleted_at`, `deleted_by`), audit trigger. No hard deletes from the app.
- Date rules are shared Zod schemas used by both forms and server.
- Compliance status is computed when read, never stored.

## Security and privacy rules
- Never read, print or commit `.env` files, keys or tokens. The privileged database URL exists only in the worker's environment. The Supabase secret (service-role) key exists in the worker, and in the web app only for Supabase Auth admin calls in `src/lib/supabase/admin.ts`, imported only by the user-management actions; never for Storage or tables (ADR-025).
- **Synthetic data only.** No real names, NI numbers, dates of birth, addresses or documents in code, seeds, tests, fixtures, logs, screenshots or prompts.
- Never log personal data. Sentry runs with PII scrubbing.
- Validate everything on the server; never trust the client.
- Uploads: quarantine → virus scan → staff review. Signed URLs live 60 seconds or less. Every sensitive view or download is audited.
- Agreement tick boxes are never pre-ticked; records store who, what, when and where and are insert-only.
- If you notice a security or privacy problem anywhere — even outside the current task — say so straight away.

## Project layout (target — confirm in the architecture ADRs)
```
src/app/                routes and layouts only (thin pages)
src/features/<feature>/ one folder per feature (ADR-023):
                          schema.ts    Zod schemas shared by forms and server
                          *.ts         business rules (pure TS, tests beside them)
                          data.ts      reads, through withUser()
                          actions/     server actions, one per file
                          hooks.ts     TanStack Query hooks for the screens
                          components/  the feature's own UI
src/components/ui/      shared UI (shadcn/ui based)
src/components/form/    shared form fields
src/lib/db/             withUser(), privileged client (restricted)
src/lib/supabase/       Supabase Auth clients (admin.ts: Auth admin calls only)
src/lib/actions/        server action helpers
src/lib/permissions.ts  can(), shared by every feature
worker/             background service (pg-boss, ClamAV, backups)
prisma/             Prisma schema and migrations (RLS, triggers, grants as hand-written SQL)
supabase/           Supabase config and email templates
tests/              Playwright end-to-end tests
docs/               see docs/README.md
```

## Commands
Keep this list accurate. Node 22 or newer (`.nvmrc` says 26).
- `npm run dev` — starts the app on `http://localhost:3000`.
- `npm run lint` — ESLint.
- `npm run typecheck` — generates Next.js route types, then runs `tsc --noEmit`.
- `npm test` — Vitest unit tests (`src/**/*.test.ts`), run once. `npm run test:watch` re-runs on save.
- `npm run test:db` — runs the database access tests (`prisma/tests/`) against the database in `DIRECT_URL`, inside a transaction that is rolled back.
- `npm run db:deploy` — applies new migrations in `prisma/migrations/`. Only after Zak has read the migration and said yes.
- `npx prisma generate` — rebuilds the typed database client in `src/generated/` (`npm install` runs it).
- `npm run format` — Prettier rewrites the code. `npm run format:check` only reports.
- `npm run build` — production build. Run it before a pull request: some mistakes (a wrong CSS import) only show here.
- `npm run supabase:local` — starts the Supabase copy on this computer (Docker must be running), with its emails kept in a local inbox. `npx supabase stop` ends it.
- `npm run test:e2e` — Playwright browser tests (`tests/e2e/`). They start the app on port 3100 against the local Supabase copy only, never the real project. Run `npm run supabase:local` first.

## Docs rules
- Every feature has `docs/features/phase-N/FNN-<name>.md` (copy `_TEMPLATE.md`). Update it in the same change as the code, including its status, **Code map** and **Impact if changed**.
- `docs/roadmap.md` holds the feature list, dependency map and status. `docs/features/README.md` holds how a feature is built. Update both when they change.
- Business rules in words → `docs/domain/`. Undecided items → `docs/open-questions.md`. Terms → `docs/glossary.md`.
- No timelines or estimates in the roadmap or feature docs.
- Architecture → `docs/architecture/`, decisions → `docs/decisions/`, testing → `docs/testing/`, running and maintaining the system → `docs/maintainer-guide/`, security → `docs/security/`.
- Document environment variable **names** only, never values.
