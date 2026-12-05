# Run log: US-6 AC1 deterministic "Why this rank" explanation

Written by the `/add-feature` skill during the run. It summarizes the session; the session transcript is the original record.

Plan: `docs/plans/6-why-this-rank.md`. Branch `feat/hw5-custom-skill-mcp`, base `92a82ac`.

## Steps 1–2. Requirement analysis and repository inspection (before 2026-12-05T05:20:57Z)

- Read PRD US-6, Ranking and AI features; DESIGN §6; mockup `Results.dc.html` 272–291.
- Inspected `src/lib/ranking/{score,rank,badges}.ts`, `src/lib/sources/types.ts`, `docs/plans/4-weight-presets.md`.
- `git ls-files src docs/plans tests`: no explanation code; no `src/lib/ai/`.
- `grep -rn -E "toEqual\(|toStrictEqual\(" src/lib/ranking/rank.test.ts`: whole-result `toStrictEqual` at lines 289 and 297, so `rankListings` output is left unchanged.
- Gaps between DESIGN §6, the mockup and US-6 AC3 recorded as decisions D1–D4 in the plan, for user approval.

## Step 3. Acceptance criteria, plan and authorization (2026-12-05T05:20:57Z)

- Wrote the plan with criteria E1–E9 and decisions D1–D4, and created this log.
- Waiting for approval of the plan, decisions D1–D4 and the commit policy.
- Deviation: the skill says to stop at step 1 on ambiguous specs; the D1–D4 questions were asked together with the step 3 approval instead, so there was one stop.
- Approval received. It was delegated: given by the user's supervising Claude Code session under the user's standing authorization for routine Task 2 plans and local TDD commits, not a personal review by the user. The plan and D1–D4 were approved as written. Commit policy approved for the plan, `[red]`, `[green]` and optional `[refactor]` commits; no push.
- `git add docs/plans/6-why-this-rank.md` → passed.
- `git commit -m "docs(plans): add plan for US-6 AC1 why-this-rank explanation …"` → passed: `[feat/hw5-custom-skill-mcp b86e605]`, 1 file changed, 83 insertions.

## Step 4. Baseline (2026-12-05T05:22:14Z)

- `npm test` → passed: `Test Files  13 passed (13)`, `Tests  253 passed (253)`. 0 failed, 0 skipped.

## Step 5. Test first (RED) (2026-12-05T05:22:14Z)

- Created `src/lib/ranking/explain.test.ts` with 18 tests named `US-6 AC1 E1: …` to `US-6 AC1 E9: …`. It reuses `PRESETS`, `rankListings`, `normalizeShoppingResults` and the recorded fixture `tests/fixtures/google-shopping/headphones.json`. No existing test changed.

## Step 6. RED verification (2026-12-05T05:22:58Z)

- `npx vitest run src/lib/ranking/explain.test.ts` → failed as expected: `Error: Cannot find module './explain' imported from …/src/lib/ranking/explain.test.ts`. That is the expected reason (missing module), not a typo or setup error.
- `npm test` → failed only on the new file: `Test Files  1 failed | 13 passed (14)`, `Tests  253 passed (253)`. Existing tests still pass.
- `git add src/lib/ranking/explain.test.ts` → passed.
- `git commit -m "test(ranking): why-this-rank explanation template [red] …"` → passed: `[feat/hw5-custom-skill-mcp 593aa20]`, 1 file changed, 197 insertions.

## Step 7. Minimal implementation (GREEN) (2026-12-05T05:23:14Z)

- Created `src/lib/ranking/explain.ts`: `explainRank(entry, weights = DEFAULT_WEIGHTS)` plus a private `rankSentences` helper. It imports only `MatchType` (type) and `DEFAULT_WEIGHTS`/types from `./score`, so ranking stays pure. Test files not edited.

## Step 8. GREEN verification (2026-12-05T05:23:16Z)

- `npx vitest run src/lib/ranking/explain.test.ts` → passed: `Tests  18 passed (18)`.
- `npm test` → passed: `Test Files  14 passed (14)`, `Tests  271 passed (271)`.

## Step 9. Refactor (2026-12-05T05:23:16Z)

- No refactor needed: about 40 lines in two functions under 25 lines each; no duplication with `score.ts` (it reuses `FactorScores`, `Weights`, `DEFAULT_WEIGHTS`). The local `FACTORS` tuple doubles as the D4 tie-break order. Exporting `score.ts`'s private `Factor` type would touch a file outside the approved scope.

## Step 10. Regression and quality checks (2026-12-05T05:23:24Z)

- `npm run lint` → passed (`eslint`, no output).
- `npm run typecheck` → passed: `✓ Types generated successfully`, `tsc --noEmit` with no errors.
- `npm test` → passed (step 8 run, no source change since): 14 files, 271 tests.
- `npx vitest run --coverage` → passed: 14 files, 271 tests. `All files` Statements 95.69% (178/186), Branches 95.68% (133/139), Functions 98% (49/50), Lines 96.29% (156/162). The text table lists only files below 100%, so `src/lib/ranking` does not appear in it.
- `npx vitest run --coverage --coverage.include=src/lib/ranking/** --coverage.reporter=text-summary` → denied by the shell, not by permissions: `(eval):1: no matches found: --coverage.include=src/lib/ranking/**` (zsh glob).
- Retried with the glob quoted: `npx vitest run --coverage "--coverage.include=src/lib/ranking/**" --coverage.reporter=text-summary` → passed: `src/lib/ranking` Statements 100% (74/74), Branches 100% (50/50), Functions 100% (27/27), Lines 100% (61/61).
- `npx prettier --check src/lib/ranking/explain.ts src/lib/ranking/explain.test.ts docs/plans/6-why-this-rank.md docs/plans/6-why-this-rank.run-log.md` → **denied**: `This command requires approval`. The skill names no alternative, and `npm run format` would rewrite every file in the repo, which the skill forbids. Not retried. **The formatting check is still needed; verification is incomplete.**

## Step 11. Evidence (2026-12-05T05:23:50Z)

- `git status --short` →
  - `?? docs/plans/6-why-this-rank.run-log.md`
  - `?? src/lib/ranking/explain.ts`
- `git diff --stat 92a82ac` (committed so far; untracked files are not listed) →
  - `docs/plans/6-why-this-rank.md   |  83 +++`
  - `src/lib/ranking/explain.test.ts | 197 +++`
  - `2 files changed, 280 insertions(+)`
- With the GREEN commit, the task's files are exactly the four in the plan.

## Step 12. Commits (2026-12-05T05:23:50Z)

- Policy: approved (delegated). Plan commit `b86e605`, `[red]` commit `593aa20`. The `[green]` commit stages `src/lib/ranking/explain.ts` and this log. No `[refactor]` commit (step 9). No push, merge or rebase.
