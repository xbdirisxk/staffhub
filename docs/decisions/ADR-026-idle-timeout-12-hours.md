# ADR-026: Idle sign-out after 12 hours

- **Status:** accepted
- **Date:** 2026-12-05
- **Features affected:** F3
- **Source:** Zak, in the auth planning thread. Changes ADR-017's idle value (30 minutes).

## Context
The spec set a 30 minute idle timeout. Zak wants staff signed out after 12 hours without use instead.

## Options considered
1. **30 minutes** — the spec's value and CareHub's. Staff sign in often.
2. **12 hours** — staff stay signed in through a working day.

## Decision
`IDLE_TIMEOUT_MINUTES = 720`. The browser timer signs the person out after 12 hours with no mouse or keyboard use. Supabase's own inactivity timeout is 12 hours 10 minutes, a little longer so it never ends a session before the browser timer.

## Why
Zak's choice, so staff are not signed out during a working day.

## Consequences
- **Risk:** StaffHub holds health and DBS data. A signed-in computer left unlocked gives up to 12 hours of access. Staff must lock their screens, and sign out on shared computers. Recorded in `security/threat-model.md`.
- The absolute session default (OQ-11) is also 12 hours, so the idle limit rarely acts first. Answering OQ-11 may make Zak want a different idle value.
- The browser timer is not the control on its own: Supabase's 12 h 10 min inactivity timeout is the server-side idle limit, and the absolute limit (OQ-11) is enforced by Supabase's session time-box.
- The sign-in footer and the signed-out screen say "12 hours".
