# Architecture

How StaffHub fits together. These pages start from spec v3 and are refined in the architecture and data-design sessions (with the `architect` and `db-rls-reviewer` agents). Where a page says **draft**, it states the spec's outline and waits for that session.

| Doc | Contents | State |
| --- | --- | --- |
| `overview.md` | System context, the pieces, request lifecycle, folder layout | draft from spec |
| `data-model.md` | Phase 1 tables, relationships, enums, conventions, ER diagram | draft from spec §8 |
| `rls-matrix.md` | Database access through `withUser()`, grants, helpers, table × role × operation | draft from spec §7 |
| `audit-and-soft-delete.md` | Audit trigger, app events, immutability, soft delete | draft from spec §9, §16 |
| `environments.md` | Local, staging, production; which part holds which secret | draft from spec |
| `conventions.md` | Code patterns Claude Code must follow | rules from spec and CLAUDE.md; patterns added in M1 |
| `flows/` | One file per key flow | draft from spec |
