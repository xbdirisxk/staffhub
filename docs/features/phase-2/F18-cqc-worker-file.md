# F18: CQC worker file with one-click PDF

| Phase | Status | Spec sections | Depends on | Used by |
| --- | --- | --- | --- | --- |
| 2 | phase 2 — do not build yet | readable §7, §13; AI spec §2 | F6, F7, F8, F11 | – |

> **Outline only.** This doc records what the spec says so dependencies stay visible. Before the phase starts it is expanded to the full template (`../_TEMPLATE.md`): scenarios, data and RLS, tests, review checkpoints.

## Purpose
Everything an inspector needs for one worker, in one place and one PDF.

## Includes (from the spec)
- CQC worker file screen and one-click PDF (pdf-lib), and other PDFs generated from data.
- Shows the "Overridden" flags and the signature method of every signed item.
- Permission key `pdf.generate` reserved.
- Prototype screen: cqc-file.

## Known rules and links
- Data is stored as data; PDFs are generated from it. Signed documents are the exception and are never regenerated.

## Security and privacy to plan
- Every PDF generation and download audited.
- PDF holds special category data: how it is delivered and stored must be decided.

## Risks to confirm
Everything not listed above is undecided. Add questions to `../../open-questions.md` when this feature is planned.

## Human review checkpoints
Same stages as every feature (`../README.md`). Before planning: re-read the spec and the prototype screens for this feature, and confirm the phase has started.
