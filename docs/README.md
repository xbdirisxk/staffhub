# StaffHub documentation

Everything someone needs to understand, build, test, run and support Primeway StaffHub, from A to Z. Written for two readers: Zak, and the AI agents (Claude Code) that build with him. Code follows these documents, not the other way round.

## Start here

**People** read in this order:
1. `overview.md` — the whole project on one page.
2. `roadmap.md` — phases, features, dependencies and status.
3. `status.md` — what is happening now, what is blocked, what is next.
4. `open-questions.md` — everything still undecided.
5. The feature doc for whatever you are working on, in `features/`.

**Claude Code** reads, before any task:
1. `../CLAUDE.md` — working rules.
2. `specs/staffhub-spec-v3-ai.md` — the source of truth.
3. `status.md` and `open-questions.md`.
4. The feature doc, and every domain, architecture and decision doc it links to.
5. `architecture/conventions.md` before writing code.

## Map

| Path | What lives there | Update when |
| --- | --- | --- |
| `overview.md` | The project A–Z on one page | Scope, stack or phases change |
| `glossary.md` | Every term used in the code and docs | A new term appears |
| `roadmap.md` | Phases → features → milestones, dependency graph, status of each. No dates | A feature's status or dependencies change |
| `status.md` | Now, blocked, next, waiting on Zak | Every session |
| `open-questions.md` | Open items OQ, contradictions C, gaps G, each with the default used meanwhile | A question appears or is answered |
| `changelog.md` | Changes to the spec, decisions and docs structure | A spec version, decision or answer lands |
| `progress.md` | Session log: done, next, open questions | End of every session |
| `later-improvements.md` | Things that work now but should be looked at again once the system is complete | A shortcut is taken, a risk is accepted for now, or one is dealt with |
| `specs/` | Sources: AI spec, readable spec, project context, prototype, old design notes | New spec version only |
| `domain/` | The business rules in plain words: roles, stages, date rules, gates, status, constants | A rule changes (with its code and tests) |
| `architecture/` | How it fits together: overview, data model, access and RLS, audit, environments, code conventions, flows | Structure, tables, policies or flows change |
| `decisions/` | ADRs: one file per decision with its options and reasons | A decision is made, changed or reversed |
| `features/` | How a feature is built, and one doc per feature, by phase | The feature's code, data, rules or dependencies change |
| `testing/` | Test strategy, test data rules, how to run | Test tooling or approach changes |
| `security/` | Threat model, data protection, PR and go-live checklists | A new risk or control appears |
| `maintainer-guide/` | Setting up, running, deploying, backing up, supporting | Anything operational changes |

## Rules for these docs
- British English, sentence case, plain words. Explain why, not only what.
- Each fact lives in one place; other docs link to it. Rules link to the spec section they come from.
- Never write secrets, keys, real personal data or `.env` values. Name environment variables only.
- Diagrams in Mermaid, so they live in git and render on GitHub.
- **No timelines or estimates** in the roadmap or feature docs.
- Do not invent requirements. Anything unclear becomes an item in `open-questions.md`.
- A change is not finished until its docs are updated in the same change: the feature doc (including **Impact if changed**), `roadmap.md`, `status.md`, and an ADR for any decision with trade-offs.
