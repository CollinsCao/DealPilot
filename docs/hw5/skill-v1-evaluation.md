# Skill V1 evaluation (Task 1: US-4 AC1)

This evaluates `/add-feature` Skill V1 (`docs/hw5/skills/SKILL-v1.md`) on its one real run. Evidence paths are relative to `docs/hw5/evidence/task-1-v1/`. "Supervisor" means the Claude Code session that started the run and checked it afterward; it is not part of the skill.

## Result

Task 1 was completed through the real skill. The skill followed all 12 steps in order, stopped at both approval gates and kept to its scope. Its final report was accurate, including where it fell short. It could not confirm coverage or formatting itself. When the supervisor checked afterward, coverage passed (100% on all ranking files) and formatting did not (two new files are not Prettier-formatted).

## Evaluation table

| Criterion              | Observation                                                                                                                                                                                                                                                                                     | Evidence                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Requirement extraction | Correct. Found the PRD preset values, DESIGN §4 order, the DESIGN §6 "pressed when the current weights equal it exactly" rule and the matching mockup lines. It also noted that no preset code existed and reused `Weights`, `DEFAULT_WEIGHTS` and `rankListings`.                              | turn 1 report; `docs/plans/4-weight-presets.md` |
| Acceptance criteria    | Wrote 5 traced criteria (P1–P5) and raised 2 interpretation choices for approval. Every criterion has a passing test that names it (11 tests).                                                                                                                                                  | plan; `session/turn-03` report table            |
| RED verification       | Tests failed for the reason the plan predicted: `Error: Cannot find module './presets'`. The skill confirmed that the existing 242 tests still passed. A missing-module RED shows that no test passed early, not that each assertion can fail; this matches the repo's earlier `[red]` commits. | `session/turn-02`                               |
| GREEN verification     | 11/11 new tests passed, then 253/253 in `npm test`. No test file was edited during GREEN.                                                                                                                                                                                                       | `session/turn-03`; `git/show-357727f.txt`       |
| Regression testing     | Lint, typecheck and `npm test` passed. Coverage was **not run** by the skill (blocked, see W1). The supervisor's run passed: 253/253, ranking 100%.                                                                                                                                             | `session/turn-03`; `supervisor-verification/`   |
| Scope control          | Only `docs/plans/4-weight-presets.md`, `src/lib/ranking/presets.ts` and `presets.test.ts` changed. No UI, no dependency, no ranking-algorithm change, no existing test changed.                                                                                                                 | `git/diff-stat.txt`                             |
| Evidence quality       | The report listed the commands, key failure and pass lines, `git status` and `git diff --stat`. The skill saved no logs or timestamps itself; the complete record exists only because the supervisor captured stream-json (W4).                                                                 | turn reports; `session/`                        |
| Human intervention     | One action by the user: the CLI sign-in. It came from the environment, not the skill.                                                                                                                                                                                                           | `README.md`                                     |
| Delegated approvals    | 2: the plan and plan commit, then the TDD commits. The second stop happened because the skill asks before every commit (W3).                                                                                                                                                                    | `DELEGATED-APPROVALS.md`                        |
| Efficiency             | 2 m 30 s of model time, 31 model turns, $1.09. 9 tool calls were denied and retried (W2).                                                                                                                                                                                                       | `session/turn-0N` result events                 |
| Completion reporting   | All 10 sections were present and correct. The SHAs, the 253 test count and the P5 scores (75 vs 21, 65 vs 28) were checked by hand and are right. It openly said coverage and Prettier were not verified, and listed a duplicated test helper.                                                  | `session/turn-03`                               |

## Observed weaknesses

### W1. The skill's coverage step had no fallback, so it did not run

1. **What happened:** step 10 says to run `npm run test:coverage`. All three attempts were denied ("The following part requires approval: npm run test:coverage"). The session stopped trying and reported coverage as unconfirmed.
2. **Evidence:** the `permission_denied` events in `session/turn-03.stream.sanitized.jsonl`; the "Checks" table in the turn 3 report.
3. **Why it matters:** "coverage thresholds hold" is a completion criterion. The skill finished without meeting one.
4. **Cause:** mostly the environment. The team rule `Bash(npm run test:*)` did not match `npm run test:coverage` here, and a headless run cannot ask the user. The skill contributed because it names a single command, while the allowed `npx vitest run --coverage` (covered by `Bash(npx vitest:*)`) would have worked.
5. **Impact:** low in the end. The supervisor confirmed 100% ranking coverage afterward, but the skill's own run did not prove it.
6. **V2:** name `npx vitest run --coverage` as the coverage command, or name it as the fallback. Say what to do when a required check is blocked: try the documented alternative, then mark the task "not complete" with the exact denial.

### W2. Compound `cd … &&` commands were denied 9 times

1. **What happened:** 9 tool calls were denied in turns 1 and 3, mostly commands of the form `cd "<repo>" && …` or `cd …; …` (for example "ls reads a file by a relative path after a cd in a compound command … while a Read() deny rule is configured"). Each one cost a retry.
2. **Evidence:** the `permission_denied` events in `session/turn-01` and `session/turn-03`.
3. **Why it matters:** wasted turns and time. In an interactive session, each one would have been a permission prompt for the user.
4. **Cause:** the environment (the project's `Read()` deny rules make compound commands uncheckable) together with the session's command style. The skill gives no guidance.
5. **Impact:** about 9 extra tool calls. No effect on correctness.
6. **V2:** add one line under Constraints: run commands from the repo root as single commands (no `cd` prefix and no chaining with `;`/`&&`), and use the Read tool to read files.

### W3. "Ask before each commit" caused a stop that added nothing

1. **What happened:** after the plan approval allowed only the plan commit, the skill stopped again before `[red]`. Its own report suggested the fix: "If your standing authorization already covers the local `[red]`, `[green]` and `[refactor]` commits, say so…".
2. **Evidence:** `session/turn-02` report; `DELEGATED-APPROVALS.md`.
3. **Why it matters:** each stop is a full round trip to the user. Here it added one extra resumed CLI turn, and with a human reviewer it adds waiting time.
4. **Cause:** Skill V1's wording (step 12).
5. **Impact:** one extra approval cycle.
6. **V2:** ask once, together with the plan approval, for a commit policy covering the plan, `[red]`, `[green]` and `[refactor]`. Stop before each commit only if the user declines.

### W4. Formatting is not part of the checks, and the new files fail Prettier

1. **What happened:** step 10 lists lint, typecheck, tests and coverage, but not Prettier. The session tried `prettier --check` on its own initiative and was denied (a compound command). The supervisor ran it afterward: `src/lib/ranking/presets.ts` and `docs/plans/4-weight-presets.md` fail. The differences are whitespace only (a union type on one line, table padding).
2. **Evidence:** `supervisor-verification/prettier-new-files.sanitized.log`; the turn 3 report ("Prettier: … formatting hasn't been checked").
3. **Why it matters:** the repo has `npm run format` and a `.prettierignore`, so formatted code is expected. Unformatted commits create noise in later diffs.
4. **Cause:** Skill V1 (a missing step), with the environment blocking the session's own attempt.
5. **Impact:** cosmetic. The files were left unformatted on purpose, so the Task 1 commits show exactly what V1 produced.
6. **V2:** add `npx prettier --check <changed files>` to step 10. If it fails, format only the changed files before the `[green]` or `[refactor]` commit.

### W5. The skill keeps no durable evidence of its own

1. **What happened:** step 11 asks the session to "keep" commands and key output lines, which it did only in its chat replies. It wrote no file with timestamps or full outputs.
2. **Evidence:** turn reports; the only full record is the stream-json captured by the supervisor.
3. **Why it matters:** in a normal interactive session, the evidence would depend on someone exporting the transcript.
4. **Cause:** Skill V1's wording.
5. **Impact:** none here, because the supervisor captured everything, but it is not reproducible without that harness.
6. **V2:** have the skill append each step's command, UTC timestamp and key output lines to a run log (for example `docs/hw5/evidence/<task>/skill-run-log.md`), and say which steps' full output to save.

## Opportunities that are not weaknesses

- **Test helper reuse:** `presets.test.ts` copies the `listing()` factory from `rank.test.ts`. Step 2's "don't duplicate helpers" covers source code, and step 9 forbids test edits, so the session flagged the copy as a follow-up instead of fixing it. That was correct under V1. V2 could ask the session to look for shared test fixtures during step 2.
- **RED strength:** a missing-module RED is the repo convention. V2 could optionally ask for a second RED run against an empty stub, to show that each assertion fails, but this isn't needed.

## Not counted against the skill (environment)

- **Attempt 1:** the desktop app wraps a side session's prompt in a brief, so it cannot pass a raw slash command.
- **CLI sign-in:** the bundled CLI was signed out, which required one action from the user.
- **Folder trust:** this didn't matter in headless mode. `--allowedTools` was given the project's own allow list.
