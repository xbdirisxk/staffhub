# Maintainer guide

How to set up, run, change and support StaffHub. Written for whoever maintains it next, including future Zak. Pages are written when the code they describe exists.

| Doc | Contents | Written in |
| --- | --- | --- |
| `project-setup.md` | First-time setup of the repo, tools, branch protection and Claude Code; the first session prompts | written |
| `local-development.md` | Running the app, worker and local Supabase; seeding synthetic data | M1–M2 |
| `environment-variables.md` | Every variable: name, purpose, which service holds it (never values). See `../architecture/environments.md` | M1 onward |
| `first-admin.md` | Making the very first Admin of a Supabase project by hand, and what to do if the only Admin is locked out | written |
| `pr-review-bot.md` | The automatic Claude review on every pull request: what it checks, how to change it, cost and limits | written |
| `git-workflow.md` | Branches, pull requests, reviews, releases (rules in `CLAUDE.md`) | M1 |
| `database-migrations.md` | Writing, testing and applying migrations safely (C5) | M2 |
| `deployment.md` | DigitalOcean App Platform (web and worker), Supabase projects, domains | before beta |
| `backups-and-restore.md` | What is backed up, how to restore, how to test a restore | M8, before beta |
| `incident-response.md` | Security incidents, data breaches (ICO 72-hour rule), key rotation | before beta |
| `support-runbook.md` | Common tasks: unlock or resend a link, reset 2FA, fix a mistyped date, stuck scans | before beta |

## Session prompts
The prompts for the first sessions and every milestone are in `project-setup.md` §10–11. Before each feature, also read its doc in `../features/` and the open questions it lists.
