---
name: add-feature
description: Implement one DealPilot feature from a PRD user story and acceptance criterion using strict TDD (red, green, refactor), then verify it, log the run and report. Use when asked to add or build a feature, e.g. "/add-feature US-4 AC1 weight presets".
argument-hint: "<story-id> [AC] <short feature description>"
disable-model-invocation: true
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(npm test), Bash(npm run lint), Bash(npm run typecheck), Bash(npx vitest run:*), Bash(npx prettier --check:*), Bash(npx prettier --write:*), Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git add:*), Bash(git commit:*), Bash(date -u:*)
---

# /add-feature

Implement the feature described in: **$ARGUMENTS**

Follow the steps in order. Do not skip a step. Do not combine writing a test and its implementation in the same step. `CLAUDE.md`, `docs/PRD.md`, `docs/architecture.md` and `docs/design/DESIGN.md` are the sources of truth. If this skill conflicts with them, they win; say so in the report.

## How to run commands

- Run every command from the repository root, one command per call. Don't prefix commands with `cd`, and don't chain them with `&&`, `;` or `|`. Permission rules check each command on its own, and compound commands are often denied.
- Read files with the Read tool and search with Glob and Grep, not `cat`, `sed`, `ls` or `grep` in the shell.
- If a command is denied, don't try to get around the rule (another wrapper, `npm --prefix`, a different shell form). Use the alternative this skill names, if there is one. Otherwise record the denial and carry on.

## Run log

Keep a run log at `docs/plans/<story>-<short-name>.run-log.md`, next to the plan. Create it in step 3 and append to it after every step from 3 to 12. Each entry has:

- the step number and name, and the UTC time from `date -u +%FT%TZ`
- each command exactly as run, with its outcome (passed, failed or denied) and the key output lines quoted
- any failure, denial, retry or deviation from the plan

Start the log with this line: "Written by the `/add-feature` skill during the run. It summarizes the session; the session transcript is the original record." Never put secrets, tokens or `.env` values in the log.

## 1. Requirement analysis

- Find the user story and acceptance criteria in `docs/PRD.md` that match the arguments. Also read any related rules in the PRD (for example the Ranking and AI features sections) and `docs/design/DESIGN.md`.
- Restate the requirement in your own words in 2–4 sentences.
- If the arguments don't map to a PRD story, or the specs are ambiguous or contradict each other, list the questions and stop for an answer.

## 2. Repository inspection

- Find the existing code, types and tests that the feature touches (start with `src/lib/`).
- Check whether the feature, or part of it, already exists. Don't duplicate existing helpers, types, constants or test fixtures. Reuse them.
- Note the conventions you must follow: file naming, named exports, test location and test-name format.

## 3. Acceptance criteria, plan and authorization

- Write numbered, testable acceptance criteria (`AC1`, `AC2`, …), each traced to its source (PRD line, DESIGN section).
- List the files you expect to create or change, and anything explicitly out of scope.
- Save the plan to `docs/plans/<story>-<short-name>.md`, following the format of the existing plans in `docs/plans/`, and create the run log.
- **Stop and ask the user, in one message, for two things:**
  1. approval of the plan, and
  2. a commit policy: may you make the local commits for this plan (the plan commit, `[red]`, `[green]` and an optional `[refactor]`) without asking again?
- If the user approves the commit policy, don't ask again before those commits. If they decline it, ask before each commit.
- Whatever the policy, stop and ask again before: changing the approved scope or files, adding a dependency, changing or deleting an existing test, editing settings or CI, or anything outside the local repository (push, merge, rebase, external services).

## 4. Baseline

- Run `npm test` and record the totals (files, tests, passed, failed, skipped).
- If the baseline is not green, stop and report. Don't fix unrelated failures.

## 5. Test first (RED)

- Write tests for the acceptance criteria only, next to the code, as `*.test.ts`.
- Test names start with the story and criterion, e.g. `it("US-4 AC1: …")`.
- Don't change or delete existing tests.

## 6. RED verification

- Run the new tests with `npx vitest run <file>`.
- Confirm they fail **for the expected reason** (missing export, or a specific assertion), not because of a typo or setup error. Quote the key failure line.
- Confirm that the existing tests still pass.

## 7. Minimal implementation (GREEN)

- Write the smallest change in source files that makes the new tests pass.
- Don't edit test files during GREEN.
- Follow `CLAUDE.md`: TypeScript strict, no `any`, named exports, ranking stays pure (no `next`, Prisma or I/O imports).

## 8. GREEN verification

- Run the new tests, then `npm test`. Every test must pass.

## 9. Refactor

- Review the new code for duplication, naming and clarity. Refactor only if it is a real improvement that keeps behavior the same; otherwise record "no refactor needed" and why.
- Don't change test files during refactoring. Re-run the tests after any refactor.

## 10. Regression and quality checks

Run each of these as its own command and record each result in the run log:

- `npm run lint`
- `npm run typecheck`
- `npm test`
- Coverage: `npx vitest run --coverage`. This runs the same Vitest coverage as `npm run test:coverage`. If it is denied, try `npm run test:coverage` once. The ranking code (`src/lib/ranking`) must stay ≥ 90% and overall coverage ≥ 70%.
- Formatting: `npx prettier --check <file> <file> …`, listing every file this task created or changed (source, tests, plan and run log) and nothing else. If it fails, run `npx prettier --write` on the failing files from that list only, then run the check again. Don't format other files.

**A required check that was denied or could not run means verification is incomplete.** Don't report the feature as done. Record the exact denial message and name the check that is still needed.

## 11. Evidence

- Make sure the run log has the exact commands, UTC times and key output lines (RED failure, GREEN pass counts, coverage figures, Prettier result, final totals), plus every denial and retry.
- Record `git status` and `git diff --stat` in the run log.

## 12. Commits

- The repo convention is separate commits: `docs(plans): …` for the plan, `test(<scope>): … [red]`, `feat(<scope>): … [green]` and optionally `refactor(<scope>): … [refactor]`.
- Follow the commit policy from step 3. Stage only the files of this task. Commit the run log with the last commit.
- Never push, merge or rebase.

## Constraints

- Don't add dependencies.
- Don't weaken, skip or delete existing tests, and don't change expected values to match wrong code.
- Don't change files unrelated to the feature.
- Don't call external APIs from tests; use the fixtures in `tests/fixtures/`.
- Never read or print `.env` values or other secrets.

## Completion criteria

The feature is done only when all of these are true:

- Every acceptance criterion has at least one passing test whose name cites it.
- The RED failure was observed and was for the expected reason.
- `npm run lint`, `npm run typecheck` and `npm test` pass, coverage was measured and meets the thresholds, and the changed files pass `prettier --check`.
- No unrelated files changed.
- The run log is complete.

If any of these is not true, say "not complete" and list what is missing.

## Completion report

End with this report:

1. **Feature:** story, criteria, one-line summary
2. **Acceptance criteria:** each AC → test name(s) → pass/fail
3. **Baseline:** totals before
4. **RED:** command and key failure line
5. **GREEN:** command and pass counts
6. **Refactor:** what changed, or why nothing did
7. **Checks:** lint, typecheck, tests, coverage (with figures), formatting, each with its result
8. **Files changed:** `git diff --stat`
9. **Commits:** made, with the commit policy that applied
10. **Denials and retries:** each denied command and what you did instead
11. **Run log:** its path
12. **Open issues:** assumptions, deviations from the plan, follow-ups
13. **Status:** complete, or not complete with what is missing
