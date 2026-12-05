# Environments

**Draft.** Finalise in the architecture session.

| Environment | Web app | Worker | Database and storage | Data |
| --- | --- | --- | --- | --- |
| Local | `npm run dev` | run locally | local Supabase (CLI) | synthetic only |
| Staging / test site | DO App Platform (LON) | DO worker (LON) | separate Supabase project (London) | synthetic only. Each phase is tested here before real users (readable spec §3) |
| Production | DO App Platform (LON) | DO worker (LON) | Supabase Pro, eu-west-2 | real, pilot branch first |

## Who holds which secret
| Secret (name only) | Web app | Worker | Local |
| --- | --- | --- | --- |
| Supabase URL and publishable/anon key | ✓ | ✓ | ✓ |
| Pooled database URL for `withUser()` | ✓ | | ✓ |
| Service-role (secret) key | Supabase Auth admin calls only, in `src/lib/supabase/admin.ts` (ADR-025) | ✓ | ✓ (local stack only) |
| Privileged / direct database URL | **never** | ✓ | ✓ (migrations) |
| Spaces credentials | | ✓ | |
| Email provider key (Resend, ADR-028) | ✓ for app emails | ✓ if the worker sends | dev catcher |
| Resend SMTP password for auth emails | kept in Supabase's auth settings, not the app | | |
| Sentry DSN | ✓ | ✓ | optional |

- Secrets live only in DigitalOcean's encrypted settings. `.env*` files are git-ignored and never read by Claude Code.
- No `NEXT_PUBLIC_` variable may hold a key, database URL or secret.
- Primeway owns every account, the domain, the repository and the data.
- Exact variable names: `../maintainer-guide/environment-variables.md` (written in M1).
