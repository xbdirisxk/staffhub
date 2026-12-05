# ADR-003: Web app only: desktop staff screens, phone-first link pages

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F1, F3, F10
- **Source:** `specs/project-context.md` §5 decision 2; AI spec §14

## Context
v2 was responsive on desktop, tablet and phone.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
A web app only, no native app. Staff screens are desktop-first (min 1024 px). Applicant link pages are phone-first.

## Why
Carers open links on mobile browsers; office staff work at desks. Designing staff screens for phones too would slow a solo build.

## Consequences
Every link page needs a Playwright test at a phone viewport. Staff screens need not work below 1024 px.
