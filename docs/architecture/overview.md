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
- The **web app** holds neither the service-role key nor the privileged database URL. It reaches Postgres only through `withUser()`.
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
src/app/            routes, layouts, server actions
src/components/     UI (shadcn/ui based)
src/lib/domain/     business rules (pure TS, unit-tested)
src/lib/db/         withUser(), privileged client (restricted)
src/lib/validation/ shared Zod schemas
src/lib/email/      email interface (provider TBC)
src/lib/permissions.ts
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
- Email provider (OQ-06).
