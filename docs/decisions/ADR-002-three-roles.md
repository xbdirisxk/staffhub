# ADR-002: Three roles: Admin, Branch Manager, HR

- **Status:** accepted
- **Date:** decided before 2026-12-01 (spec v3, 20 Nov 2026); recorded 2026-12-05
- **Features affected:** F2, F3, all
- **Source:** `specs/project-context.md` §5 decision 1; AI spec §4

## Context
v2 had five roles: Admin, Branch Admin, HR, Recruitment, Read-only.

## Options considered
Not recorded in detail at the time. The alternative was the earlier approach described in Context.

## Decision
Three roles only: `ADMIN`, `BRANCH_MANAGER`, `HR`. Roles are stored as data and checked only through `can()`.

## Why
Primeway's recruiters are its HR staff, so a separate Recruitment role adds nothing today. Fewer roles keep permissions and RLS simple.

## Consequences
A Recruitment or Read-only role can be added later without a rewrite, because sensitive tables have their own policies. If non-HR recruiters are hired, add a Recruitment role without health, DBS and confidential access **before** they get accounts. No `RECRUITMENT` or `READ_ONLY` values exist anywhere now.
