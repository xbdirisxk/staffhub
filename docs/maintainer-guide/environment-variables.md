# Environment variables

Names only. Never write a value here, in chat, in a commit or in a screenshot. Values live in `.env.local` on a developer's machine (git-ignored) and in the host's encrypted settings. `.env.example` lists the same names.

| Name | Used by | Public? | Where the value comes from | Since |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | web | yes | Supabase, Project Settings, API Keys | auth step 3 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | web | yes (`sb_publishable_…`) | Supabase, Project Settings, API Keys | auth step 3 |
| `SUPABASE_SECRET_KEY` | web, read only in `src/lib/supabase/admin.ts` (ADR-025); later the worker | **no** | A secret key (`sb_secret_…`) made for the StaffHub web app only, so it can be revoked on its own | auth step 3 |
| `RESEND_API_KEY` | nobody's `.env.local`: set it in your own terminal when you run `npx supabase config push`. `supabase/config.toml` names it as the SMTP password | **no** | Resend (ADR-028) | auth step 3 |

Still to come, with the step that first needs them: `DATABASE_URL` and `DIRECT_URL` (database step), `INVITE_EMAIL_DOMAINS` (user management).

## Rules
- No `NEXT_PUBLIC_` variable may hold a key that is secret, a database URL or a password. Anything with that prefix is sent to the browser.
- Vercel's Preview environment gets no `SUPABASE_SECRET_KEY` (ADR-029).
- Claude Code never reads `.env` files. If a variable is missing, it tells you the name and you add it yourself.
- With no Supabase URL and publishable key, the app still runs: everyone counts as signed out.
