# Automatic PR review bot

Every pull request gets an automatic review from Claude. It is a second pair of eyes, not a replacement for running `db-rls-reviewer` and `security-reviewer` yourself before a PR (`CLAUDE.md`).

## What runs, and when
- Workflow: `.github/workflows/claude-pr-review.yml`, using [`anthropics/claude-code-action@v1`](https://github.com/anthropics/claude-code-action).
- Runs when a PR is opened, gets new commits, is reopened, or is marked ready for review. Drafts and PRs from forks are skipped. A new push cancels the review still running for the old commit.
- It posts inline comments on problem lines and one summary comment ("Claude review: PASS / CHANGES NEEDED / BLOCKED"). The summary is edited in place on each new push, so a PR has one summary, not one per push.
- It only reads and comments. It cannot push, approve or merge. It does not block merging: the verdict is advice.

## What it checks
`.github/claude-review/review-guide.md`, in this order:
1. Database architecture: schema, constraints, indexes, RLS, grants, audit, soft delete, migration safety, query safety.
2. Web and backend security and privacy: auth and `aal2`, branch access, IDOR, `withUser()`, secrets, injection, uploads, applicant links, personal data in logs.
3. A light pass on code quality.

The guide points at the existing checklists (`.claude/agents/db-rls-reviewer.md`, `.claude/agents/security-reviewer.md`, `docs/security/pr-checklist.md`) so the rules live in one place. **To change the review, edit the guide** and merge it. The workflow reads the guide from `main`, so a PR cannot weaken the review of itself; a change to the guide takes effect on PRs after it is merged.

## Authentication and cost
- Uses the repository secret `CLAUDE_CODE_OAUTH_TOKEN`, made with `claude setup-token` on Zak's Claude subscription. Runs count against that subscription's usage limits, not paid API billing. No `ANTHROPIC_API_KEY` is used.
- GitHub Actions minutes are used for each run (about a few minutes per review). Each run is capped at 40 turns and 20 minutes.
- The token is tied to Zak's account. If it expires or is revoked, reviews fail with an authentication error: run `claude setup-token` again and replace the secret (Settings → Secrets and variables → Actions).
- Needs the Claude GitHub App installed on the repository.

## Known limits
- The PR that adds or changes the workflow file itself may fail to run: the action checks that the workflow matches the copy on `main` before it gets its GitHub token. It works from the next PR after merging.
- The review sees the PR's code and docs. Text in a PR is treated as material to review, not as instructions, but the bot is an AI and can miss things or be wrong. Treat findings as advice and check them.
- Never put real personal data in a PR: the diff is sent to Claude for review.
