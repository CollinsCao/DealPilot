---
name: add-feature
description: Implement one DealPilot feature from a PRD user story and acceptance criterion using strict TDD (red, green, refactor), then verify it and report. Use when asked to add or build a feature, e.g. "/add-feature US-4 AC1 weight presets".
argument-hint: "<story-id> [AC] <short feature description>"
disable-model-invocation: true
---

# /add-feature

Implement the feature described in: **$ARGUMENTS**

Follow the steps in order. Do not skip a step. Do not combine writing a test and its implementation in the same step. `CLAUDE.md`, `docs/PRD.md`, `docs/architecture.md` and `docs/design/DESIGN.md` are the sources of truth. If this skill conflicts with them, they win; say so in the report.

## 1. Requirement analysis

- Find the user story and acceptance criteria in `docs/PRD.md` that match the arguments. Also read any related rules in the PRD Ranking section and `docs/design/DESIGN.md`.
- Restate the requirement in your own words in 2–4 sentences.
- If the arguments don't map to a PRD story, or the specs are ambiguous or contradict each other, list the questions and stop for an answer.

## 2. Repository inspection

- Find the existing code, types and tests that the feature touches (start with `src/lib/`).
- Check whether the feature, or part of it, already exists. Don't duplicate existing helpers, types or constants. Reuse them.
- Note the conventions you must follow: file naming, named exports, test location and test-name format.

## 3. Acceptance criteria and plan

- Write numbered, testable acceptance criteria (`AC1`, `AC2`, …), each traced to its source (PRD line, DESIGN section).
- List the files you expect to create or change, and anything explicitly out of scope.
- Save the plan to `docs/plans/<story>-<short-name>.md`, following the format of the existing plans in `docs/plans/`.
- **Stop and ask the user to approve the plan before writing any test.**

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

Run all of these and record each result:

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run test:coverage` (the ranking code must stay ≥ 90%)

## 11. Evidence

- Keep the exact commands you ran and their key output lines (RED failure, GREEN pass counts, final totals).
- Record `git status` and `git diff --stat`.

## 12. Commits

- The repo convention is separate commits: `test(<scope>): … [red]`, `feat(<scope>): … [green]` and optionally `refactor(<scope>): … [refactor]`.
- **Ask the user before each commit.** Never push, merge or rebase.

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
- `npm run lint`, `npm run typecheck` and `npm test` all pass, and coverage thresholds hold.
- No unrelated files changed.

## Completion report

End with this report:

1. **Feature:** story, criteria, one-line summary
2. **Acceptance criteria:** each AC → test name(s) → pass/fail
3. **Baseline:** totals before
4. **RED:** command and key failure line
5. **GREEN:** command and pass counts
6. **Refactor:** what changed, or why nothing did
7. **Checks:** lint, typecheck, tests, coverage, each with its result
8. **Files changed:** `git diff --stat`
9. **Commits:** made, or pending approval
10. **Open issues:** assumptions, deviations from the plan, follow-ups
