# Domain rules

The business rules of StaffHub in plain words, one file per area. Each rule links to the spec section it comes from and names where its code and tests live. In code these rules live in plain TypeScript files in each feature's folder, `src/features/<feature>/`, and in `src/lib/permissions.ts`, with unit tests beside them (100% coverage of the rule files), never in pages or components (ADR-023).

| File | Rules | Spec |
| --- | --- | --- |
| `roles-and-permissions.md` | The three roles, the `can()` action keys, branch access | §4, §5 |
| `stages-and-dependencies.md` | The 16 stages, hard dependencies, stage states and colours, target times | §6.1–6.3 |
| `date-rules.md` | The 11 date rules and the override | §6.6 |
| `gates-and-compliance-status.md` | Gate 1, Gate 2, "Why blocked?", compliance status | §6.4–6.5 |
| `constants.md` | Every fixed number kept in code | §6, §10, §12, §13 |

If a rule here and the AI spec disagree, the spec wins: fix this file and tell Zak.
