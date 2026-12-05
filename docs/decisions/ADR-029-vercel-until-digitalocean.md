# ADR-029: Vercel during development and production tests, then DigitalOcean

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** F1, F3, F13
- **Source:** Zak, in the auth planning thread

## Context
The spec puts the web app on DigitalOcean App Platform (London) and listed Vercel as "do not add". The app is already connected to Vercel, at `https://staffhub.primewaycare.com` and `https://staffhub-one.vercel.app`, and Zak wants to keep it there while building and testing.

## Options considered
1. **DigitalOcean from the start** — as the spec says; more set-up before there is anything to test.
2. **Vercel while building and testing, DigitalOcean for the live service** — fast previews now; one move later.

## Decision
Option 2. The app runs on Vercel during development and production tests, then moves to DigitalOcean App Platform (London). The live address stays `https://staffhub.primewaycare.com`, which moves with the app.

## Why
Zak's choice: the Vercel project and domain already work.

## Consequences
- Vercel functions run in the London region (`lhr1`).
- Synthetic data only while on Vercel, unless C11 is answered otherwise: Vercel is a US company, and the spec keeps production data in London.
- Every branch gets a public preview address. Protect previews with Vercel Authentication, and give the Preview environment no Supabase secret key, so a preview can never invite users or reach real accounts.
- Supabase Auth's Site URL is `https://staffhub.primewaycare.com`; its redirect URLs list the live address, the Vercel address and `http://localhost:3000` (`architecture/environments.md`).
- Nothing in the code may depend on Vercel-only features (Vercel KV, Edge Config, Vercel Analytics, Vercel cron), so the move needs no code changes.
- The move is in the go-live checklist: DNS to DigitalOcean, remove the Vercel project and its GitHub app, take the Vercel address out of Supabase, rotate the secrets Vercel held.
