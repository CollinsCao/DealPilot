# `/add-feature` iteration report: V1 → V2

Each change in V2 answers a weakness that was observed in the real Task 1 run of V1 (`docs/hw5/skill-v1-evaluation.md`). Nothing in V2 is specific to Task 2: the skill stays a general `/add-feature <story> [AC] <description>` command.

| File                                                                                 | SHA-256                                                            |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `SKILL-v1.md` (archived V1)                                                          | `53c1d899d2c0f9ccca88994f29aeeef7d98744650ca7b9307be16a3e1e84abef` |
| `SKILL-v2.md` (archived V2, byte-identical to `.claude/skills/add-feature/SKILL.md`) | `3e865429ec883706d814088bf74d5d8c217366689c5253288f651d0ce919dbaa` |

The full line diff is `SKILL-v1-to-v2.diff`; the hashes are also in `SHA256SUMS`.

## Changes

| Weakness in V1 (evidence)                                                                                                           | Change in V2                                                                                                                                                                                                                                                                                                                               | Where                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| **W1** Coverage never ran: `npm run test:coverage` was denied 3 times and V1 had no alternative (`task-1-v1/session/turn-03`).      | The coverage command is `npx vitest run --coverage`, the same Vitest run that `npm run test:coverage` performs, which the team's `Bash(npx vitest:*)` rule already allows. `npm run test:coverage` is the single fallback. A denied or skipped required check now means "verification incomplete", and the report must say "not complete". | Step 10; Completion criteria; report item 13                                                   |
| **W2** 9 denials, mostly `cd "<repo>" && …` compound commands (`task-1-v1/session/turn-01`, `turn-03`).                             | New "How to run commands" section: one command per call from the repo root, no `cd` prefix, no `&&`/`;`/`                                                                                                                                                                                                                                  | `, Read/Glob/Grep instead of `cat`/`sed`/`ls`/`grep`, and no workarounds for a denied command. | "How to run commands" |
| **W3** "Ask before each commit" caused an extra stop after the plan approval (`task-1-v1/session/turn-02`).                         | One authorization message in step 3: plan approval plus a commit policy for the plan, `[red]`, `[green]` and `[refactor]` commits. Material changes still need a new approval: scope, dependencies, existing tests, settings/CI, anything outside the local repo.                                                                          | Step 3; Step 12                                                                                |
| **W4** No formatting step; two Task 1 files failed Prettier (`task-1-v1/supervisor-verification/prettier-new-files.sanitized.log`). | Step 10 runs `npx prettier --check` on exactly the files the task created or changed, and `--write` only on the failing ones from that list.                                                                                                                                                                                               | Step 10                                                                                        |
| **W5** No durable record of the run from the skill itself; only the supervisor's capture existed.                                   | A run log at `docs/plans/<story>-<short-name>.run-log.md`, appended after every step from 3 to 12 with UTC times, exact commands, outcomes, denials and retries. It is labeled as the skill's summary, not the original transcript.                                                                                                        | "Run log"; Step 11; report item 11                                                             |
| Opportunity: Task 1 copied a test factory instead of reusing it.                                                                    | Step 2 now says to reuse existing test fixtures too.                                                                                                                                                                                                                                                                                       | Step 2                                                                                         |

## Permissions

V2 adds an `allowed-tools` line to the skill's frontmatter. That is Claude Code's documented way for a skill to declare the tools it needs while it runs. It lists only the commands the skill names: the read and edit tools, `npm test`, `npm run lint`, `npm run typecheck`, `npx vitest run`, `npx prettier --check`/`--write`, read-only `git` plus `git add`/`git commit`, and `date -u`. The project's `deny` and `ask` rules still apply (for example `git push`, `.env` reads, `rm -rf`). Nothing was added to `.claude/settings.json`, and the headless runner (`docs/hw5/tools/run-turn.sh`) passes the same `--allowedTools` list as in Task 1.

This means the V1/V2 comparison is not a pure test of the instruction text: V2 also carries its own tool list. The comparison in `docs/hw5/evidence/task-2-v2/COMPARISON.md` keeps the two effects apart where the evidence allows.

## What was kept

The 12-step order, the TDD rules, the plan-approval gate, the constraints and the completion report structure are unchanged, apart from the additions above.

## Results

See `docs/hw5/evidence/task-2-v2/COMPARISON.md` for the measured V1 vs V2 results and the W1–W5 verdicts, written after the Task 2 run.
