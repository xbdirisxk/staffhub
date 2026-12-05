# Primeway StaffHub

Staff recruitment and compliance web app for Primeway Care, a UK domiciliary care company. It keeps every carer ready for a CQC inspection (Regulations 18 and 19): nobody works alone until two approval gates are passed, and every check keeps evidence of who did it and when. It holds UK GDPR special category data, so security and branch separation are built in from the start.

Separate from CareHub, Primeway's client system.

## Start here
- **The project in one page:** [`docs/overview.md`](docs/overview.md)
- **Phases, features and status:** [`docs/roadmap.md`](docs/roadmap.md) and [`docs/status.md`](docs/status.md)
- **Everything still undecided:** [`docs/open-questions.md`](docs/open-questions.md)
- **Every doc:** [`docs/README.md`](docs/README.md)
- **Source of truth:** [`docs/specs/staffhub-spec-v3-ai.md`](docs/specs/staffhub-spec-v3-ai.md)
- **Working with Claude Code:** [`CLAUDE.md`](CLAUDE.md)

## Stack
Next.js (App Router, server actions) on DigitalOcean App Platform in London · Prisma through `withUser()` so row-level security applies · Supabase Postgres, Auth (TOTP) and Storage in London · a Node.js worker with pg-boss and ClamAV · Tailwind and shadcn/ui · React Hook Form and Zod · Vitest and Playwright · Sentry EU with personal data scrubbed.

## Running it
First-time setup: [`docs/maintainer-guide/project-setup.md`](docs/maintainer-guide/project-setup.md). Commands are listed in `CLAUDE.md` once milestone M1 sets them up.

## Rules that matter
- Synthetic data only outside production. Never commit `.env` files, keys or real personal data.
- Changes reach `main` through pull requests using `.github/pull_request_template.md`.
