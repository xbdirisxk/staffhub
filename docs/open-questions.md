# Open questions, contradictions and gaps

Everything that is not decided yet lives here, in one place. Nothing in this file is a requirement until Zak answers it.

**How to use this file**
- Each item has an id, the features it affects, and the **default used meanwhile**. Claude Code builds with the default and leaves a `// TBC: OQ-nn` comment in the code where it matters.
- A feature doc lists the items that touch it under **Risks to confirm**. Deal with them when you start that feature, or whenever you have time.
- When you answer an item: write the answer here, set its status to `answered`, record it as an ADR in `decisions/` if it has trade-offs, and update every feature doc and domain doc it touches. Add a line to `changelog.md`.
- Never delete an item. An answered item stays, with its answer, so the history is clear.

Status values: `open` · `answered` · `superseded`

Last reviewed: 2026-12-11 (G24 to G27 and G29 answered; G20 and G28 partly; G30 added)

## Summary

| Id | Question (short) | Blocks | Default meanwhile | Status |
| --- | --- | --- | --- | --- |
| OQ-01 | Gate 1 requirements | F8 | Stages 1–12 complete | open |
| OQ-02 | DBS Adult First for Gate 1 | F8 | Not allowed (flag off) | open |
| OQ-03 | Separation of duties at gates | F8 | Allowed, both people recorded | open |
| OQ-04 | Stage target times | F6 | References 14 d, DBS 28 d, others none | open |
| OQ-05 | HEIC uploads | F5, F10 | Not accepted | open |
| OQ-06 | Email provider and DPA | F3, F10 | Resend (ADR-028); DPA still to sign before go-live | answered |
| OQ-07 | Retention periods | F13, F17, F20 | Nothing is purged | open |
| OQ-08 | CQC steps for transfers | F12 | Review flag only | open |
| OQ-09 | Phase 2 migration scope | F22 | — (Phase 2) | open |
| OQ-10 | File backup retention and frequency | F9 | Weekly, keep last 4 | open |
| OQ-11 | Absolute session length | F3 | 12 hours | answered |
| OQ-12 | Is a tick box enough; dropdown wording; e-signature acceptability | F10, F11, F27 | Build tick box + dropdown as specified; labels marked TBC | open |
| OQ-13 | Who may soft-delete a signed document | F11 | Admin only | answered |
| C1 | F5 depends on F9, but uploads come before the worker | F5, F9 | Build F5 with a stubbed scan; F9 replaces the stub | open |
| C2 | Application form needs the agreement, but F11 comes after F10 | F10, F11 | Application declaration built in F10 | open |
| C3 | Transfers must change insert-only rows | F2, F11, F12 | Not built until decided | open |
| C4 | What "Agree online" means for the contract | F10, F11, F6 | Stage 10 completes only from an approved paper contract | open |
| C5 | Where migrations live (Prisma vs Supabase CLI) | F1, F2 | Prisma migrate, with hand-written SQL inside its migration files | answered |
| C6 | "Missing renewal" and Leaver are Phase 2 | F8 | Phase 1 Blocked = expired document or failed check | open |
| C7 | OQ-13 listed open but already in the spec | — | Closed: Admin only | answered |
| C8 | "Data stays in London" vs Sentry EU and email EU | F1, F10, F13 | Record in the DPIA | open |
| C9 | Prototype says staff drafts are saved on idle sign-out | F3 | No staff autosave | open |
| C10 | Outdated design files, starter README, missing AGENTS import | docs | Fixed in the docs set of 2026-12-05 | answered |
| C11 | Real data during "production tests" on Vercel vs "data stays in London" | F1, F3, F13 | Synthetic data only while the app is on Vercel | open |
| G1 | Status for applicants who withdraw or are not hired | F5, F6 | Not modelled; ask before F5 | open |
| G2 | Is a worker record made when a link is sent? | F5, F10 | Ask before F10 | open |
| G3 | When stage 1 completes | F6, F10 | Ask before F6 | open |
| G4 | Application and health form questions | F10 | Prototype 4-step form as a draft only | open |
| G5 | Interview form and scoring fields | F6 | Notes and evidence only | open |
| G6 | How references are requested and recorded | F6 | Recorded by staff from outside the system | open |
| G7 | What "Identity verified" records | F6 | Approved ID document(s) + who and when | open |
| G8 | Which courses are "mandatory training" | F4, F7, F8 | Ask before F7 | open |
| G9 | Which course relates to each competency type | F7 | Ask before F7 | open |
| G10 | List of "services competent to provide" | F7, F8 | Ask before F7 | open |
| G11 | Revoking a gate approval | F8 | Columns exist; no flow | open |
| G12 | Who changes employment status | F5 | Ask before F5 | open |
| G13 | What can be soft-deleted in Phase 1, and undo | F2, F5 | `record.delete` for all roles; Admin fixes via support | open |
| G14 | Who resets 2FA devices; the only Admin's device | F3 | Admin anyone; Branch Manager HR in own branch (ADR-027); only Admin's device: runbook | answered |
| G15 | Multi-branch HR users: who assigns and removes | F3 | Admin only for extra branches; a Branch Manager may deactivate them (ADR-027) | answered (removing: G24) |
| G16 | Who receives alerts and notifications | F10, F12 | All staff in the branch | open |
| G17 | Employee number format and who sets it | F5 | Free text, optional | open |
| G18 | Should RLS also check `aal2`? | F2 | Yes, as in CareHub | answered |
| G19 | Invite emails need the email provider (OQ-06) | F3 | Resend through Supabase Auth SMTP (ADR-028) | answered |
| G21 | May a person hold two kinds of role? | F2, F3 | No: one kind of role per person | answered |
| G22 | Dedicated owner role for `audit_log` | F2 | Not built; add-only by grants and triggers, as CareHub | open |
| G23 | How a soft delete is done under RLS | F2, F5 | Nothing soft-deleted from the app yet; decide before F5 | open |
| G24 | Taking a person out of one branch while they keep another | F3 | An Admin can either deactivate the account (off everywhere) or take the person out of one branch. Removal not built yet | answered |
| G25 | What "edit a user" may change | F3 | Name; an Admin may also change the role and add a branch. Role change not built yet | answered |
| G26 | Who reads sign-in events | F3 | Admins, and a Branch Manager for the HR users of their own branches. Branch Manager part not built yet | answered |
| G27 | An Admin with no branch chosen | F3, F5 | Admin chooses a branch in the top bar; Users and Branches work without one | answered |
| G28 | Limits on guessing a password or code; locking an account | F3, go-live | Lock the account after 7 wrong tries (not built yet). How long, and who unlocks, still open | **partly answered, build before real use** |
| G29 | A Branch Manager learns whether an email is already a user | F3 | A Branch Manager gets one neutral message for every invite failure outside their own branches. A weaker hint remains | answered (changed after review) |
| G30 | Which address to write to the audit log after the move to DigitalOcean | F3, F9, go-live | First `x-forwarded-for` value (right on Vercel) | open |
| G20 | Safeguards around a 2FA reset | F3 | Sign the user's sessions out, write `MFA_RESET`, email the user (email not built yet). Identity check still open | partly answered |

---

## Open items from the spec (OQ-01 to OQ-13)

These come from spec section 16 and PROJECT-CONTEXT section 8.

### OQ-01 — Gate 1 requirements
- **Question:** is Gate 1 "stages 1–12 complete"?
- **Source:** AI spec §6.4, §16.1. **Affects:** F8, F6.
- **Default meanwhile:** stages 1–12 complete, as proposed in the spec. Keep the list in one constant so it is easy to change.
- **Answer:** —

### OQ-02 — DBS Adult First for Gate 1
- **Question:** may Gate 1 pass with a DBS Adult First check while the full certificate is pending?
- **Source:** AI spec §6.4, §16.2. **Affects:** F8.
- **Default meanwhile:** no. `ALLOW_DBS_ADULT_FIRST_FOR_GATE1 = false`.
- **Answer:** —

### OQ-03 — Separation of duties
- **Question:** may the person who completed a check approve the gate for the same worker?
- **Source:** AI spec §6.4, §16.3. **Affects:** F8.
- **Default meanwhile:** allowed, and both the completer and the approver are recorded.
- **Answer:** —

### OQ-04 — Stage target times
- **Question:** what are the target times per stage?
- **Source:** AI spec §6.3, §16.4. **Affects:** F6 (amber vs red).
- **Default meanwhile:** references 14 days, DBS 28 days, every other stage has no target (never overdue).
- **Answer:** —

### OQ-05 — HEIC uploads
- **Question:** accept HEIC photos from iPhones?
- **Source:** AI spec §10, §16.5. **Affects:** F5, F10.
- **Default meanwhile:** no. PDF, JPEG and PNG only. The upload page tells iPhone users how to send a JPEG.
- **Answer:** —

### OQ-06 — Email provider
- **Question:** which provider (UK or EU processing, with a signed DPA)?
- **Source:** AI spec §3, §16.6. **Affects:** F3 (invites), F10 (links and alerts).
- **Default meanwhile:** all email goes through `lib/email`; development uses a local mail catcher. No real emails until decided.
- **Answer (2026-12-05, Zak):** Resend, as in CareHub. Supabase Auth sends invitation and reset emails through Resend's SMTP; app emails go through `lib/email`. A DPA with Resend is still needed before go-live, and Resend keeps logs outside the UK (see C8). ADR-028.

### OQ-07 — Retention periods
- **Question:** how long are records kept, including unsuccessful applicants and leavers?
- **Source:** AI spec §16.7. **Affects:** F13 (go-live prerequisite), F17, F20.
- **Default meanwhile:** nothing is purged. Must be answered before real data (F13).
- **Answer:** —

### OQ-08 — CQC steps for branch transfers
- **Question:** which extra steps does CQC expect when a worker moves branch?
- **Source:** AI spec §16.8. **Affects:** F12.
- **Default meanwhile:** the review flag only. A checklist is added later.
- **Answer:** —

### OQ-09 — Phase 2 data migration scope
- **Question:** which existing staff and documents are migrated from spreadsheets and Drive?
- **Source:** AI spec §16.9. **Affects:** F22.
- **Default meanwhile:** none (Phase 2).
- **Answer:** —

### OQ-10 — File backup retention
- **Question:** keep the last 4 weekly copies? Is daily needed?
- **Source:** AI spec §12, §16.10. **Affects:** F9.
- **Default meanwhile:** weekly on Sunday 02:00 Europe/London, keep the last 4.
- **Answer:** —

### OQ-11 — Absolute session length
- **Question:** how long can a session last, however active?
- **Source:** AI spec §13, §16.11. **Affects:** F3.
- **Default meanwhile:** 12 hours.
- **Answer (2026-12-08, Zak):** 12 hours, as the security review recommended. Set as the session time-box in `supabase/config.toml` (`[auth.sessions] timebox`). It is the same length as the idle limit (ADR-026), so the idle limit rarely acts first.

### OQ-12 — Online agreement and e-signatures
- **Question:** (a) is a tick box enough for application declarations and policy acknowledgements (Primeway's employment adviser to confirm)? (b) what are the dropdown labels? (c) is a simple electronic signature acceptable for contracts (Phase 3)?
- **Source:** AI spec §10a, §16.12. **Affects:** F10, F11, F27.
- **Default meanwhile:** build exactly as specified. Labels "Agree online" and "Sign on paper at the office", marked TBC.
- **Answer:** —

### OQ-13 — Who may soft-delete a signed document
- **Question:** who may move a signed copy to the bin?
- **Source:** PROJECT-CONTEXT §8.13.
- **Answer (2026-12-05):** Admin only. Both specs already say so (AI spec §10a, readable spec §11). See C7.

---

## Contradictions (C1 to C10)

Found on 2026-12-01 when the project context, both specs, the prototype and the repo were compared. The AI spec wins on behaviour unless Zak decides otherwise.

### C1 — F5 depends on F9, but uploads are built before the worker
- **What disagrees:** the feature map says F5 (worker profile and documents) depends on F9 (background worker). Milestone M4 builds staff uploads with the scan stubbed, and M8 builds the worker later.
- **Affects:** F5, F9, roadmap order.
- **Suggestion (used meanwhile):** F5 depends on F9 only for scanning. F5 is built with a stub that marks uploads `PENDING_SCAN` and never lets anyone open them; F9 replaces the stub. No real file is viewable before F9 is done.
- **Answer:** —

### C2 — The application form needs the agreement, but F11 comes after F10
- **What disagrees:** the application form cannot be submitted without the online agreement (step 4, spec §10a). F11 (agreements) depends on F10 and is built after it (M10 after M9).
- **Affects:** F10, F11.
- **Suggestion (used meanwhile):** the `agreement` table is created in F2. F10 builds the application declaration (tick box, dropdown, agreement record). F11 adds policy acknowledgements and paper signatures.
- **Answer:** —

### C3 — Transfers must change rows that cannot change
- **What disagrees:** a transfer updates `branch_id` on "all dependent rows" (spec §5). But `agreement` rows are insert-only (§10a), signed documents cannot change (§10a), and `audit_log` is append-only (§9).
- **Affects:** F2 (grants, triggers), F11, F12.
- **Options:** (a) one narrow, audited database function used only by the transfer, allowed to change `branch_id` and nothing else on those rows; (b) those rows keep their original `branch_id`, and RLS reads them through the worker's current branch.
- **Default meanwhile:** none. Do not build transfers (M11) until this is decided as an ADR.
- **Answer:** —

### C4 — What "Agree online" means for the contract
- **What disagrees:** the signing-preference dropdown offers "Agree online", and the readable spec calls stage 10 "Contract completed (signed or agreed)". In Phase 1, stage 10 completes only when an approved scanned paper contract exists (AI spec §6.1, §10a).
- **Affects:** F6, F10, F11. Linked to OQ-12.
- **Default meanwhile:** stage 10 completes only from an approved `CONTRACT_SIGNED` document. The dropdown answer is stored but does not complete anything.
- **Answer:** —

### C5 — Where migrations live
- **What disagrees:** the AI spec §7 says "Prisma migrate with hand-written SQL". `CLAUDE.md` places SQL migrations in `supabase/`, and the Supabase CLI is installed.
- **Affects:** F1, F2, maintainer guide.
- **Default meanwhile:** none. Decide as an ADR in the architecture session, before M2.
- **Answer (2026-12-06, Zak; recorded 2026-12-08):** Prisma. Migrations live in `prisma/migrations/` and are run with Prisma migrate. RLS policies, helper functions, grants and triggers are hand-written SQL inside those migration files (`npx prisma migrate dev --create-only`, then edit). The `supabase/` folder keeps only `config.toml` and the email templates.

### C6 — Blocked and Leaver depend on Phase 2 features
- **What disagrees:** compliance status says a "missing renewal" makes a worker Blocked, and Leaver is a status. Renewals (F14) and leavers (F17) are Phase 2.
- **Affects:** F8.
- **Suggestion (used meanwhile):** in Phase 1, Blocked = an expired document or a failed check. `LEAVER` stays in the enum and the status function, but no Phase 1 screen sets it. Whether Phase 1 has a way to change employment status is G12.
- **Answer:** —

### C7 — OQ-13 is already answered
- **What disagrees:** PROJECT-CONTEXT lists "who may soft-delete a signed document" as open, but both specs say Admin only.
- **Answer (2026-12-05):** closed as Admin only.

### C8 — "Data stays in London" vs Sentry and email
- **What disagrees:** all production data stays in London, but Sentry runs in the EU region and the email provider may process data in the EU.
- **Affects:** F1, F10, F13 (DPIA).
- **Suggestion:** record both as processors in the DPIA. Sentry receives no personal data (scrubbing on, no replay). Emails carry the first name and link only.
- **Note (2026-12-05):** the email provider is Resend (ADR-028), which keeps its logs in the US. Record it in the DPIA with its transfer safeguards.
- **Answer:** —

### C9 — Staff drafts on idle sign-out
- **What disagrees:** the prototype's sign-out screen says "Your drafts were saved". Only the applicant form is specified as saving automatically.
- **Affects:** F3.
- **Default meanwhile:** the spec wins: no staff autosave. The sign-out screen will not promise saved drafts.
- **Answer:** —

### C10 — Outdated files in the repo
- **What disagreed:** `specs/design/` and `prototype-notes.md` describe v2 (teal accent, five roles). The root README was the Next.js starter and mentioned Vercel. `CLAUDE.md` did not import `AGENTS.md`.
- **Answer (2026-12-05):** fixed in the docs set: design files marked outdated, README rewritten, import added.

### C11 — Real data while the app is on Vercel
- **What disagrees:** Zak said on 2026-12-05 that the app runs on Vercel during development and production tests, then moves to DigitalOcean (ADR-029). The spec says production data stays in London, and Vercel is a US company whose app servers process every request, including health and DBS data on screen.
- **Affects:** F1, F3, F13 (DPIA).
- **Default meanwhile:** synthetic data only while the app is on Vercel, with its functions set to the London region. Real staff or applicant data waits for DigitalOcean, or for a DPIA entry with Vercel's DPA and transfer safeguard.
- **Answer:** —

---

## Gaps (G1 to G19)

Things no source answers. Do not invent an answer: ask when the feature starts.

### G1 — Applicants who are not hired
Employment status has only `ACTIVE`, `INACTIVE`, `SUSPENDED`, `LEAVER`. There is no status for someone who withdraws, fails the interview or is rejected. **Affects:** F5, F6, dashboard lists, retention (OQ-07). **Ask before:** F5.

### G2 — When a worker record is created
Is a `worker` row created when a link is sent (the link needs `worker_id`), and what happens to it if the person never replies or the link expires? **Affects:** F5, F10, retention. **Ask before:** F10.

### G3 — When stage 1 completes
Does "Application received" complete on submit, or when staff approve the application in Pending review? **Affects:** F6, F10. **Ask before:** F6.

### G4 — Application and health declaration questions
The spec stores them as Zod-validated JSON but does not list the questions. Is the prototype's 4-step form the source? Health questions are special category data and may need advice. **Affects:** F10. **Ask before:** F10.

### G5 — Interview form and scoring
Listed as a recruitment record (readable spec §7) but there is no table or field list. **Affects:** F6. **Default:** notes and evidence on `worker_stage` only.

### G6 — How references work
Are references requested outside the system, or by a referee link? What is recorded for each referee, and how many are needed? **Affects:** F6. **Default:** staff record requests and outcomes; no referee link.

### G7 — What "Identity verified" records
Stage 6 has no table. **Default:** an approved ID document plus who completed the stage and when. **Affects:** F6.

### G8 — Mandatory training
Stage 12 and Gate 1 need "mandatory training", but `training_course` has no mandatory flag. Which courses count? **Affects:** F4, F7, F8.

### G9 — Related training for each competency
Stage 14 is locked until the "related course" is complete. Which course relates to which competency type? **Affects:** F7.

### G10 — Services competent to provide
Gate 2 records `services text[]` and needs `COMPETENT` for each service. Is it a fixed list, and how does a service map to competency types? **Affects:** F7, F8.

### G11 — Revoking a gate
`gate_approval` has `revoked_at/by/reason`, but no flow, permission key or trigger is specified (for example, Right to Work expires after Gate 2). **Affects:** F8. **Default:** columns exist; no revoke screen.

### G12 — Changing employment status
Who can set a worker to inactive or suspended in Phase 1, and from which screen? There is no permission key. The prototype has a "change employment status" screen. **Affects:** F5.

### G13 — Soft delete in Phase 1
Which records can be deleted from which screens? The bin and restore are Phase 2: how is a mistaken delete undone until then? **Affects:** F2, F5. **Default:** `record.delete` for all roles as in §4; an Admin restores through a support procedure.

### G14 — Resetting 2FA
Only an Admin resets lost devices. May a Branch Manager do it for their own branch? Who resets the only Admin's device? **Affects:** F3, support runbook.
**Answer (2026-12-05, Zak):** yes, a Branch Manager may reset the authenticator app of HR users in their own branch; an Admin may reset anyone's. The only Admin's own device stays a runbook procedure. ADR-027.

### G15 — HR users in several branches
Who assigns an HR user to a second branch? Can one branch's manager remove them from another? **Affects:** F3. **Default:** only an Admin changes a user's branches outside the manager's own branch.
**Partly answered (2026-12-05, Zak):** the Branch Manager of branch A may deactivate an HR user who also works in branch B; the account is then off in every branch (ADR-027). Who adds a second branch is still open.
**Answer (2026-12-10, Zak):** only an Admin gives an HR user another branch. The same goes for a Branch Manager, who may now manage more than one branch (ADR-027, amended). Taking a person out of a branch is G24.

### G16 — Who gets alerts
Do locked-link, pending-review and infected-file alerts go to every staff user in the branch, or certain roles? **Affects:** F10, F12. **Default:** `notification.user_id = null` (all branch staff).

### G17 — Employee number
No format, and nothing says who sets it or whether it must be unique. **Affects:** F5. **Default:** optional free text, unique per branch when set.

### G18 — `aal2` in RLS
Should RLS policies also require two-step sign-in (`aal2` in the JWT claims), as a second layer behind the server check? CareHub does this. **Affects:** F2. **Ask before:** M2.
**Answer (2026-12-08, Zak):** yes, as in CareHub ("keep things as they are in CareHub"). The RLS helper functions give nothing unless the token says `aal2`, the person has a `staff_user` row and the account is active.

### G19 — Invite emails depend on OQ-06
M3 (auth) sends invitation emails, so the email provider question blocks auth too, not only links. **Affects:** F3. **Default:** use the development mail catcher until OQ-06 is answered.
**Answer (2026-12-05):** OQ-06 is answered (Resend, ADR-028).

### G21 — One kind of role per person
May one person be HR in one branch and a Branch Manager (or an Admin) as well? ADR-027 gives a person "a role" and says only HR and Admin may hold more than one branch, but does not rule out a mix. **Affects:** F2, F3. **Default used:** no. The database refuses a second kind of role for the same person (`app.guard_one_kind_of_role`). Raised 2026-12-08 while writing the auth migration.
**Answer (2026-12-10, Zak):** yes, one kind of role per person. An HR user or a Branch Manager may hold that one role in several branches.

### G22 — Owner of the audit log
`audit-and-soft-delete.md` says `audit_log` is owned by a dedicated role. On Supabase the migration runs as `postgres`, which owns every table. **Affects:** F2. **Default used:** as CareHub: no update, delete or truncate right for anyone, and triggers that refuse all three even for the owner. A dedicated owner role is not built. Raised 2026-12-08.

### G23 — How a soft delete is done under RLS
Every read rule hides rows where `deleted_at` is set. Postgres checks the read rule on the row as it becomes, so a plain `update … set deleted_at = now()` from the app is refused. **Affects:** F2, F5 and every later table. **Default used:** nothing can be soft-deleted from the app yet (no right to set `deleted_at`). Suggested: one `security definer` function per kind of row that checks permission and marks the row. Decide before F5. Raised by `db-rls-reviewer`, 2026-12-08.

### G24 — Taking a person out of a branch
An Admin can give a person another branch, but nothing yet takes one away while the person keeps their others: no role row can be changed or removed from the app. **Affects:** F3. **Default used:** not built; an Admin deactivates the whole account when a person must lose access. Ties in with G23 (how a soft delete is done). Raised 2026-12-10.
**Answer (2026-12-11, Zak):** an Admin has two choices: deactivate the account, which switches it off everywhere, or take the person out of one branch while they keep their others. Taking a person out of a branch is not built yet; it needs the soft delete of G23.

### G25 — What "edit a user" may change
The spec lists user management without saying which details can be changed afterwards. **Affects:** F3. **Default used:** a manager may correct a person's name; an Admin may also add the person to another branch. Nobody can change a person's email or role, or take a branch away (G24): the Admin deactivates the account and invites the person again. Raised 2026-12-11.
**Answer (2026-12-11, Zak):** a name can be changed, and an Admin can also change a person's role and add a branch. Changing a role is not built yet. Still to confirm: which changes are allowed (HR to Branch Manager and back; to or from Admin), given one kind of role per person (G21). Email stays unchangeable.

### G26 — Who reads sign-in events
`LOGIN`, `LOGIN_FAILED` and `MFA_ENROLLED` are about a person, not a branch. **Affects:** F3, the audit log screen. **Default used:** they are filed under no branch, so only Admins can read them. Should a Branch Manager see the sign-ins of their own staff? Raised 2026-12-11.
**Answer (2026-12-11, Zak):** yes. A Branch Manager can read the sign-in events of the staff they manage, which is HR users in their own branches for now. Not built yet: the events are still filed under no branch, so only Admins can read them.

### G27 — An Admin with no branch chosen
An Admin has no branch of their own and there is no "all branches" view. **Affects:** F3, F5 and every branch screen. **Default used:** an Admin starts with no branch and chooses one from the list in the top bar; the Users and Branches pages work without one. Screens that need a branch (workers, from F5) must ask the Admin to choose first. Raised 2026-12-11.
**Answer (2026-12-11, Zak):** yes, keep it as built.

### G28 — Limits on guessing a password or a code
The app signs people in from the server, so Supabase Auth's limits (per address) may count the server's address, not the visitor's. Either one person's wrong tries could slow sign-in for everyone, or a person who changes address is barely limited. Nothing locks an account after repeated wrong passwords or two-step codes; the tries are only logged (`LOGIN_FAILED`, capped at 20 an hour). **Affects:** F3, go-live. **Default used:** Supabase's limits only. **To decide before real staff use the system:** lock an account for a while after a number of wrong tries (how many, how long, who is told), and check how the hosted project counts its limits. Raised by `security-reviewer`, 2026-12-11.
**Partly answered (2026-12-11, Zak):** lock the account after 7 wrong tries. Not built yet. Still open: how long the lock lasts or who lifts it, whether wrong passwords and wrong codes count together, and who is told.

### G29 — A Branch Manager learns whether an email is a user
Before an invitation is sent the app checks that the email has no account. A Branch Manager who types an email therefore learns whether that person is a StaffHub user, even in another branch (nothing else about them). **Affects:** F3. **Default used:** accepted, because the invitation could not be made unique otherwise. Raised by both reviewers, 2026-12-11.
**Answer (2026-12-11, Zak):** accepted.
**Changed the same day, after the review of pull request 9:** the exact message broke the rule that an error must not show whether a record exists in another branch. A Branch Manager now gets one neutral message ("We could not invite this email. Ask an Admin.") for every invite failure that could depend on another branch: the email exists elsewhere, the email could not be sent, or two people invited at once. They still get the exact message for a person they can already see in their own branches, and an Admin always does. The database check is unchanged.
**What remains, to look at later:** other invite failures are rare, so the neutral message still hints that the email may exist somewhere, and that answer comes back a little faster because no email is tried. Closing both would mean showing a false "invitation sent", which is not planned.

### G30 — Which address to write to the audit log after the move
The app writes the first value of the `x-forwarded-for` header to the audit log (`src/features/auth/user-context.ts`). Vercel sets that header itself, so the value is the visitor's. Behind another proxy a visitor can send their own first value, and the log would record a false address. **Affects:** F3, F9, go-live on DigitalOcean (ADR-029). **Default used:** the first value, while the app is on Vercel. **To decide at the move:** which header the new host's proxy sets and which hop in it to trust. Raised by the review of pull request 9, 2026-12-11.

### G20 — Safeguards around a 2FA reset
After a reset only the password protects the account until the user sets up a new app, so someone with a phished password could set one up first. Should the manager check the person's identity outside the system before resetting, and should the user get an email telling them it happened? **Affects:** F3, support runbook. **Default:** the reset signs the user's sessions out (built 2026-12-11: `app.end_sessions_of`; a page already open stops within five minutes) and writes an `MFA_RESET` audit event; the identity check and the email wait for Zak's answer. Raised by the security review of the docs on 2026-12-05.
**Partly answered (2026-12-11, Zak):** the user must get an email telling them their two-step was reset. Not built yet. Whether the manager must check the person's identity first is still open.
