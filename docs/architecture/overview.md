# System overview

Draft from AI spec §3, §7, §12, §14 and readable spec §14–15. Refine in the architecture session.

## The pieces
```mermaid
graph TB
  subgraph Staff[Office staff, desktop browser]
    SB[Staff screens]
  end
  subgraph Applicant[Applicant, phone browser]
    AB[Link pages /l/token]
  end
  subgraph DO[DigitalOcean App Platform, London]
    WEB[Next.js web app<br/>server components + server actions]
    WRK[Worker service<br/>Node.js + pg-boss + ClamAV]
  end
  subgraph SUP[Supabase, eu-west-2 London]
    AUTH[Auth + TOTP]
    PG[(Postgres + RLS + audit)]
    ST[(Storage: quarantine, documents)]
  end
  SP[(DO Spaces London: file backups)]
  EM[Email provider, UK/EU, TBC]
  SEN[Sentry EU, no PII]
  SB --> WEB
  AB --> WEB
  WEB -->|withUser, as signed-in user| PG
  WEB --> AUTH
  WEB -->|signed URLs only| ST
  WEB --> EM
  WRK -->|privileged| PG
  WRK --> ST
  WRK --> SP
  WEB --> SEN
  WRK --> SEN
```
- The **browser never talks to the database or storage directly.** Supabase's Data API stays off for app tables; `anon` has no access.
- The **web app** never holds the privileged database URL, and reaches Postgres only through `withUser()`. It holds the Supabase secret key for one job only: Supabase Auth admin calls (invite, block a sign-in, remove an authenticator app) in `src/lib/supabase/admin.ts`, made after the action has checked who is asking (ADR-025). It never uses the key to read or write app tables.
- The **worker** holds the service-role key and privileged URL. It scans uploads, expires links and backs up files (F9).

## Request lifecycle (staff)
```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Server action
  participant S as Supabase Auth
  participant D as Postgres
  B->>A: form submit
  A->>S: verify session (getUser/getClaims)
  A->>A: require aal2, resolve branch, check assignment
  A->>A: can(user, action, context), Zod parse
  A->>D: withUser: begin; set_config claims, branch, ip; set local role authenticated
  D->>D: RLS policies check row access; audit trigger writes audit_log
  D-->>A: result; commit
  A-->>B: result (no personal data in logs)
```

## Folder layout (target — confirm in the architecture ADRs)
```
src/app/                routes and layouts only (thin pages)
src/features/<feature>/ one folder per feature: schema.ts, business rules, data.ts,
                        actions/, hooks.ts, components/ (ADR-023)
src/components/ui/      shared UI (shadcn/ui based)
src/components/form/    shared form fields
src/lib/db/             withUser(), privileged client (restricted)
src/lib/supabase/       Supabase Auth clients (admin.ts: Auth admin calls only)
src/lib/actions/        server action helpers
src/lib/email/          email interface (Resend, ADR-028)
src/lib/permissions.ts  can(), shared by every feature
worker/             background service (pg-boss, ClamAV, backups)
prisma/             Prisma schema
supabase/           local config, SQL migrations (see C5)
tests/              Playwright end-to-end tests, RLS tests
docs/
```

## Still to decide (architecture session)
- C5: where SQL migrations live (Prisma migrate vs Supabase CLI).
- How the worker is deployed and sized (ClamAV needs about 1.5–2 GB RAM).
- Staging environment shape (`environments.md`).
- Email provider: answered, Resend (ADR-028). Folder layout: answered, one folder per feature (ADR-023).
