# Architecture decision records

One file per decision: `ADR-NNN-short-title.md`, from `ADR-000-template.md`. Never edit an accepted ADR's decision; write a new one that supersedes it and mark the old one `superseded by ADR-NNN`. Add a line to `../changelog.md` for each.

**When to write one:** any decision with trade-offs, including every answer to an item in `../open-questions.md` that changes behaviour, structure or data.

ADR-001 to ADR-021 are the decisions agreed before the build (`../specs/project-context.md` §5). ADR-001 is decision 5; ADR-002 to ADR-005 are decisions 1 to 4; ADR-006 to ADR-021 are decisions 6 to 21.

| ADR | Decision | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-database-access-prisma-with-rls.md) | Database access through Prisma, run as the signed-in user | accepted |
| [ADR-002](ADR-002-three-roles.md) | Three roles: Admin, Branch Manager, HR | accepted |
| [ADR-003](ADR-003-web-app-only.md) | Web app only: desktop staff screens, phone-first link pages | accepted |
| [ADR-004](ADR-004-soft-stage-order.md) | Soft stage order: only data dependencies are locked | accepted |
| [ADR-005](ADR-005-stage-colours-strict-gates.md) | Stage colours, and gates stay strict | accepted |
| [ADR-006](ADR-006-security-in-phase-1.md) | All security, schema and RLS rules are built in Phase 1 | accepted |
| [ADR-007](ADR-007-compliance-status-on-read.md) | Compliance status is calculated when read | accepted |
| [ADR-008](ADR-008-application-link-phase-1.md) | Application link stays in Phase 1 | accepted |
| [ADR-009](ADR-009-e-signatures-phase-3.md) | E-signatures move to Phase 3; paper route permanent | accepted |
| [ADR-010](ADR-010-agreement-rules.md) | Agreement rules under UK law | accepted |
| [ADR-011](ADR-011-agreement-not-lawful-basis.md) | The agreement is not the UK GDPR lawful basis | accepted |
| [ADR-012](ADR-012-ai-and-extras-phase-3.md) | AI and other extras are Phase 3 | accepted |
| [ADR-013](ADR-013-no-dbs-copy.md) | No DBS certificate copy in Phases 1–2 | accepted |
| [ADR-014](ADR-014-email-only.md) | Email only for links in Phase 1 | accepted |
| [ADR-015](ADR-015-soft-delete-from-day-one.md) | Soft delete in the schema from day one; bin screen in Phase 2 | accepted |
| [ADR-016](ADR-016-admin-only-transfers.md) | Branch transfers are an Admin-only action | accepted |
| [ADR-017](ADR-017-constants-in-code.md) | Constants in code | accepted |
| [ADR-018](ADR-018-upload-rules.md) | Upload rules | accepted |
| [ADR-019](ADR-019-equal-opportunities.md) | Equal opportunities data kept apart | accepted |
| [ADR-020](ADR-020-totp-only.md) | Two-factor by authenticator app only | accepted |
| [ADR-021](ADR-021-design-follows-prototype.md) | Design follows the v3 prototype | accepted |
| [ADR-022](ADR-022-docs-structure-and-build-loop.md) | Docs structure and the feature build loop | accepted |
| [ADR-023](ADR-023-feature-folders.md) | Code in one folder per feature | accepted |
| [ADR-024](ADR-024-tanstack-query.md) | TanStack Query for data in Client Components | accepted |
| [ADR-025](ADR-025-auth-admin-key-in-web-app.md) | The web app may use the Supabase secret key for Auth admin calls only | accepted |
| [ADR-026](ADR-026-idle-timeout-12-hours.md) | Idle sign-out after 12 hours | accepted |
| [ADR-027](ADR-027-managing-users.md) | Who manages users, resets two-step and the three account states | accepted |
| [ADR-028](ADR-028-resend-email.md) | Resend for email | accepted |
| [ADR-029](ADR-029-vercel-until-digitalocean.md) | Vercel during development and production tests, then DigitalOcean | accepted |

## Expected next (architecture session)
Where migrations live (C5) · local development with the Supabase CLI · how the worker is deployed · how transfers treat insert-only rows (C3) · `aal2` in RLS (G18).
