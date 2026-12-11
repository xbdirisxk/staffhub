# Automatic PR review bot

Every pull request gets an automatic review from Claude. It is a second pair of eyes, not a replacement for running `db-rls-reviewer` and `security-reviewer` yourself before a PR (`CLAUDE.md`).

## What runs, and when
Workflow: `.github/workflows/claude-pr-review.yml`, using [`anthropics/claude-code-action@v1`](https://github.com/anthropics/claude-code-action). It has three jobs:

1. **Claude review scope:** lists the PR's changed files. If none matches a line in `.github/claude-review/code-paths.txt` (source code, database, worker, config, workflows), the PR is skipped: docs and other minor files do not use any Claude usage.
2. **Claude review:** runs when a PR is opened, gets new commits, is reopened, or is marked ready for review. Drafts and PRs from forks are skipped. A new push cancels the review still running for the old commit. It posts inline comments on problem lines and one summary comment that starts with the verdict (PASS, CHANGES NEEDED or BLOCKED). The summary is edited in place on each push. It only reads and comments: it cannot push, approve or merge.
3. **Claude review gate:** the check that blocks the merge. It passes when the PR has the `claude-review-override` label, when no review was needed, or when the summary for the PR's latest commit says PASS. It fails on CHANGES NEEDED or BLOCKED, on a review that did not finish, and on drafts. Only comments from the Claude app count, so nobody can post a fake PASS.

## Blocking the merge, and switching it off for one PR
- **Turn blocking on (once):** in the repository, Settings → Rules → Rulesets → New branch ruleset. Target the default branch, tick "Require status checks to pass", add the check **Claude review gate**, and save. Until this is set, the gate shows red or green but does not stop a merge. The check can only be picked once it has run at least once.
- **Let one PR merge anyway:** add the label `claude-review-override` to the PR. The gate runs again within a minute and passes. The review still runs and comments; it just stops blocking. Remove the label to block again.
- **Turn blocking off for all PRs:** remove the check from the ruleset (or disable the ruleset).
- Note: a ruleset that requires checks also stops direct pushes to `main`, which the CLAUDE.md rules already forbid.

## What it checks
`.github/claude-review/review-guide.md`, in this order:
1. Database architecture: schema, constraints, indexes, RLS, grants, audit, soft delete, migration safety, query safety.
2. Web and backend security and privacy: auth and `aal2`, branch access, IDOR, `withUser()`, secrets, injection, uploads, applicant links, personal data in logs.
3. Performance: suggestions only. They never block, unless a problem is a serious drain (marked High).
4. A light pass on code quality.

Verdict: BLOCKED for any Critical finding; CHANGES NEEDED for any High finding or a Medium database or security finding; PASS otherwise.

The guide points at the existing checklists (`.claude/agents/db-rls-reviewer.md`, `.claude/agents/security-reviewer.md`, `docs/security/pr-checklist.md`) so the rules live in one place. **To change the review, edit the guide** (or `code-paths.txt` to change which files get reviewed) and merge it. The workflow reads both from `main`, so a PR cannot weaken its own review; a change takes effect on PRs after it is merged.

## Authentication and cost
- Uses the repository secret `CLAUDE_CODE_OAUTH_TOKEN`, made with `claude setup-token` on Zak's Claude subscription. Runs count against that subscription's usage limits, not paid API billing. No `ANTHROPIC_API_KEY` is used.
- GitHub Actions minutes are used for each run (about a few minutes per review). Each run is capped at 40 turns and 20 minutes.
- The token is tied to Zak's account. If it expires or is revoked, reviews fail with an authentication error: run `claude setup-token` again and replace the secret (Settings → Secrets and variables → Actions).
- Needs the Claude GitHub App installed on the repository.

## Known limits
- The PR that adds or changes the workflow file itself may fail to run: the action checks that the workflow matches the copy on `main` before it gets its GitHub token. It works from the next PR after merging.
- The review sees the PR's code and docs. Text in a PR is treated as material to review, not as instructions, but the bot is an AI and can miss things or be wrong. Treat findings as advice and check them.
- Never put real personal data in a PR: the diff is sent to Claude for review.

## When the review fails
The action hides Claude's own output because the repository is public. When a review fails, the step "Explain why the review failed" pulls out only the error message and posts it on the PR as "Claude review could not run", with what to do. The usual causes:
- **Token problem** (authentication, invalid key, please log in): run `claude setup-token` again and paste the whole token (it starts `sk-ant-oat01-`) into the `CLAUDE_CODE_OAUTH_TOKEN` secret, then re-run the workflow.
- **Usage limit reached**: wait and re-run.
- **No reason given, stopped within a second**: also usually the token. If a fresh token does not help, it may be a known problem with subscription tokens in the action ([claude-code-action#1281](https://github.com/anthropics/claude-code-action/issues/1281)).
