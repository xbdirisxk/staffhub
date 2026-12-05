# Specs

The sources the rest of the docs are built from. Do not edit these by hand: a new spec version replaces them in its own change, with its changes summarised in `../changelog.md`.

| File | What it is | Status |
| --- | --- | --- |
| `staffhub-spec-v3-ai.md` | **Build spec for Claude Code. Source of truth for behaviour.** | current |
| `staffhub-spec-v3.md` | Human-readable spec. Same content as the Word file "Primeway StaffHub – Developer Specification v3" (checked word for word on 2026-12-01; the Word file is kept outside the repo) | current |
| `project-context.md` | One-page summary of everything agreed (1 Dec 2026): stack, phases, feature map, 21 settled decisions, security rules, open items | current |
| `design/prototype/` | Clickable prototype, 97 screens, aligned with v3, later-phase screens marked. Open `index.html`; read its `README.md`. Visual and flow reference only | current |
| `design/design-spec.md`, `design-system.css`, `icons.js` | Component, spacing, type and icon notes from the original prototype | **outdated colours and roles** |
| `design/prototype-notes.md` | Build notes for the v2 prototype (five roles, Recruitment, teal) | **history only** |

## Which one wins
1. Zak's instructions in the current conversation.
2. `staffhub-spec-v3-ai.md`.
3. `staffhub-spec-v3.md` and `project-context.md`.
4. The prototype, for look and flow only.
5. `design/` notes, for component sizes and spacing only. Their teal accent, five roles, AI "suggested" fields, SMS and email 2FA codes are all outdated.

If two sources disagree and the order above does not settle it, **stop and ask**, and add the question to `../open-questions.md`.
