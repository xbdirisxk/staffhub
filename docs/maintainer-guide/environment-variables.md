# Environment variables

Names only. Never write a value here, in chat, in a commit or in a screenshot. Values live in `.env.local` on a developer's machine (git-ignored) and in the host's encrypted settings. `.env.example` lists the same names.

| Name | Used by | Public? | Where the value comes from | Since |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | web | yes | Supabase, Project Settings, API Keys | auth step 3 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | web | yes (`sb_publishable_…`) | Supabase, Project Settings, API Keys | auth step 3 |
| `SUPABASE_SECRET_KEY` | web, read only in `src/lib/supabase/admin.ts` (ADR-025); later the worker | **no** | A secret key (`sb_secret_…`) made for the StaffHub web app only, so it can be revoked on its own | auth step 3 |
| `RESEND_API_KEY` | nobody's `.env.local`: set it in your own terminal when you run `npx supabase config push`. `supabase/config.toml` names it as the SMTP password | **no** | Resend (ADR-028) | auth step 3 |
| `DATABASE_URL` | web, read only in `src/lib/db/client.ts` | **no** | Supabase, Connect, transaction pooler (port 6543, add `?pgbouncer=true`). The user is `staffhub_app.<project ref>` with the password you set for the `staffhub_app` login. Never the `postgres` login: it skips every access rule | auth step 4 |
| `DIRECT_URL` | the Prisma command line only (`prisma.config.ts`): migrations and `npm run test:db` | **no** | Supabase, Connect, session pooler (port 5432, host ending `pooler.supabase.com`, user `postgres.<project ref>`): it works over IPv4, and behaves like a normal connection, which migrations need. The direct connection (`db.<project ref>.supabase.co`) is IPv6 only. Local only: never in Vercel or any web host | auth step 4 |

| `BRANCH_COOKIE_SECRET` | web, read only in `src/features/branches/current-branch.ts` | **no** | A random text of 32 characters or more that you make up: `openssl rand -base64 32`. It stamps the cookie that remembers which branch a person is working in. Without it nobody can switch branch: everyone works in their first branch, and an Admin can choose none. Changing it only makes people choose their branch again | auth step 7 |
| `INVITE_EMAIL_DOMAINS` | web, read in `src/features/users/data.ts` | no | The company email domains an invitation may go to, separated by commas, for example `primewaycare.com`. **Needed on every deployment** (Vercel builds count as the live system): without it no invitation can be sent. On your own machine (`npm run dev`) it may be left empty, and then any email may be invited | auth step 6 |

## Setting the password of the app's database login
**IPv4 and IPv6 (2026-12-11).** `DATABASE_URL` currently uses the transaction pooler string Supabase offers by default, which Supabase says uses IPv6. If a host (Vercel now, DigitalOcean later) cannot reach the database, read the host name in the string: one ending `pooler.supabase.com` is the shared pooler and works over IPv4; `db.<project ref>.supabase.co` is IPv6 only unless the IPv4 add-on is bought. Switch to the shared pooler, port 6543. Tracked in `later-improvements.md`, row 1.

The first migration creates the login `staffhub_app` with no password. In the Supabase SQL editor run `alter role staffhub_app with password '...';` with a long random password you make up, and put the same password in `DATABASE_URL`. Do not save the query, and do not paste the password anywhere else.

## Rules
- No `NEXT_PUBLIC_` variable may hold a key that is secret, a database URL or a password. Anything with that prefix is sent to the browser.
- Vercel's Preview environment gets no `SUPABASE_SECRET_KEY` (ADR-029).
- Claude Code never reads `.env` files. If a variable is missing, it tells you the name and you add it yourself.
- With no Supabase URL and publishable key, the app still runs: everyone counts as signed out.
