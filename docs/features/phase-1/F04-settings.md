# F4: Settings (branches, document types, training courses)

| Phase | Status | Milestone(s) | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- | --- |
| 1 | in progress (branches: list, add, switch off and on. Not built: editing a branch's name, document types, courses) | M3 (branches), M4 (document types), M6 (courses) | §4, §5, §8, readable §7, §9 | F3 | F5, F7, F14, F15 |

## Purpose
The small amount of configuration stored in the database: branches, document types and training courses. Everything else is a constant in code (ADR-017).

## Includes
- Branches: create (Admin), edit, list.
- Document types: name, requires issue date, requires expiry date, reminder days, mandatory for Gate 2; shared (null branch) or branch-specific.
- Training courses: name, validity months, active; shared or branch-specific. Default list (readable §9): safeguarding, medication, moving and handling, IPC, basic life support and first aid, health and safety, fire safety, MCA and DoLS, dementia, autism and learning disability, equality and diversity, GDPR, food hygiene, Care Certificate standards.
- Signed document types `OFFER_LETTER_SIGNED`, `CONTRACT_SIGNED` exist (needed by F11).

## Excludes
Templates (F21), reminder and security settings screens (F26), users (F3).

## Who can do what
| Action | Admin | Branch Manager | HR | key |
| --- | --- | --- | --- | --- |
| Create branch | ✓ | ✗ | ✗ | `branch.create` |
| Manage document types, courses | ✓ | ✗ | ✗ | `settings.manage` |
| See them | ✓ | ✓ | ✓ | – |

## How it works
Settings pages with a sub-nav (prototype Admin flow: branches, training courses, document types). Lists use TanStack Table.

## Scenarios and edge cases
| # | Scenario | Expected behaviour | Source |
| --- | --- | --- | --- |
| 1 | A shared type and a branch type with the same name | Not specified — ask; unique per scope as a partial index is the safe default | gap |
| 2 | A course is marked inactive | Hidden for new records; existing records keep it (assumption — confirm) | gap |
| 3 | Document type changes from "no expiry" to "expiry required" | Existing documents without expiry: not specified — ask | gap |
| 4 | Which courses are mandatory for stage 12 | No flag exists | G8 |
| 5 | Branch switched off with users and workers | Its HR users and Branch Managers lose access to it (other branches unaffected); nothing is removed; an Admin switches it back on. The confirm message must say so. A branch with workers is never deleted | Zak, 2026-12-10; `roles-and-permissions.md` |
| 6 | Reminder days set now but reminders are Phase 2 | Stored only; no effect until F14 | §2 |

## Data and RLS
`branch`, `document_type`, `training_course`. Read by all roles in scope; write Admin only. Audited by trigger.

## Security and privacy
Low sensitivity. Server must enforce Admin only; UI hiding is not enough.

## Risks to confirm
G8 mandatory training · gaps 1, 2, 3, 5 above.

## Human review checkpoints
- **Plan:** the fields of each setting; the default course and document type list to seed (synthetic, confirm with Primeway).
- **UI:** compare with prototype settings screens.
- **Server/connect:** try as HR and Branch Manager — edits must be refused by the server.

## Done when
- [ ] Admin can manage branches, document types and courses; other roles cannot (tested at the server).
- [ ] Shared vs branch-specific items show correctly in each branch.

## Tests
| Type | What it proves |
| --- | --- |
| Unit | `settings.manage` and `branch.create` only for Admin |
| RLS | branch-specific items invisible to other branches |

## Code map
| Path | What it is |
| --- | --- |
| `src/features/branches/schema.ts` | Zod schema for a branch (name, short code), with tests |
| `src/features/branches/data.ts` | `listBranches()`: the branches the person may see, through `withUser()` |
| `src/features/branches/actions/create-branch.ts`, `set-branch-active.ts` | Admin only (`can(person, "branch.create")`), checked again by the database |
| `src/features/branches/components/branches-screen.tsx`, `hooks.ts` | The Branches page: list, add form, the switch with its "are you sure?" message |
| `src/app/(app)/branches/page.tsx`, `src/app/api/branches/route.ts` | Route and data for the page |
| `tests/e2e/branches.spec.ts` | Browser tests: add a branch; switching one off closes it to its staff and deletes nothing |

## Impact if changed
`mandatory_for_gate2` feeds Gate 2 (F8). Expiry fields feed compliance status (F8) and renewals (F14). Courses feed F7 and the matrix (F15).

## Maintainer notes
Adding a document type does not change any existing worker's status until Gate 2 is evaluated again.

## Change log
| Date | Change | PR |
| --- | --- | --- |
| 2026-12-11 | Branches page: list, add, switch off and on | `feat/auth-sign-in` |
