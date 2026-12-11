# Later improvements

Things that work today but should be looked at again once the system is complete, or before go-live. This is not the list of undecided questions (`open-questions.md`) and not the feature list (`roadmap.md`): nothing here blocks the build.

Add a row when a shortcut is taken or a risk is accepted for now. Remove the row when it is dealt with, and say so in `changelog.md`.

| # | What to look at again | Why | Look at it when | Added |
| --- | --- | --- | --- | --- |
| 1 | Which network the database connections use (IPv4 or IPv6) | `DATABASE_URL` uses the transaction pooler string that Supabase offers by default, which Supabase says uses IPv6. Vercel and DigitalOcean App Platform may not make outbound IPv6 connections. If the deployed app cannot reach the database (time-outs or "cannot connect" while it works locally), switch `DATABASE_URL` to the shared pooler (host ending `pooler.supabase.com`, port 6543), which works over IPv4, or buy Supabase's IPv4 add-on. Details: `maintainer-guide/environment-variables.md` | First deployment to Vercel, and again at the move to DigitalOcean (ADR-029) | 2026-12-11 |
| 2 | How efficiently the app uses database connections | Each request opens a transaction through `withUser()` and sets three values before its first query. The pool size, the pooler mode (transaction or session), how many connections each server instance holds, and the Supabase connection limit have not been measured or tuned. Measure under realistic load and adjust | After Phase 1 is feature-complete, before go-live | 2026-12-11 |
