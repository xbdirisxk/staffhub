# F27: E-signatures

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 3 | phase 3 — do not build yet | AI spec §10a; readable §11 | F10, F11 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Built-in electronic signatures, alongside the permanent paper route.

## Includes (from the spec)
- `lib/esign`; `secure_link` purpose `SIGNATURE`; DOB gate; scroll to end and consent; draw, type or tick.
- Server re-checks `source_sha256`, stamps the PDF with pdf-lib, appends a signature record page, stores `signed_sha256`; output immutable.
- Creates `agreement` with method `E_SIGNATURE`.
- Fallback: low-cost paid provider with UK/EU processing and a DPA (decided in Phase 3).
- Permission keys `signature.send`, `signature.cancel` reserved; table `signature_request` reserved.
- Prototype screens: sign, sign-done.

## Known rules and links
- Paper route stays permanently (ADR-009).

## Security and privacy to plan
- Is a simple electronic signature acceptable for contracts? OQ-12.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
