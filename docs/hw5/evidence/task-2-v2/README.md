# Task 2 evidence: `/add-feature` Skill V2 on US-6 AC1 (Phase 4)

Task 2 was run through the same real skill mechanism as Task 1. The slash command `/add-feature US-6 AC1 deterministic Why this rank explanation` was the prompt of a headless Claude Code CLI run (`claude -p`), and Claude Code expanded it from `.claude/skills/add-feature/SKILL.md`, now Skill V2 (SHA-256 `3e865429…dbaa`, committed in `5ba15b4` before the run). The session transcript shows the `<command-name>/add-feature</command-name>` block, and a `command_permissions` attachment with V2's `allowed-tools` list.

All times are UTC on 2026-12-05.

## Setup (same as Task 1)

- Claude Code 2.1.335 (bundled CLI), model `claude-opus-5-5`, permission mode `acceptEdits`, run from the repository root.
- `docs/hw5/tools/run-turn.sh`: the same CLI arguments as the Task 1 runner, with `--allowedTools` set to the 37 `allow` rules in `.claude/settings.json`, unchanged.
- Delegation policy: the supervising Claude Code session answered the skill's stop and sent no implementation instructions.

## Timeline

| Time (UTC) | Event | Evidence |
| --- | --- | --- |
| 05:20:21 | Baseline before the run: `npm test` 253/253, clean tree at `92a82ac` | supervisor session |
| 05:20:26–05:21:52 | **Turn 1:** `/add-feature …` invoked; requirements, inspection, plan with E1–E9 and decisions D1–D4, run log created; one stop for plan, D1–D4 and commit policy | `session/turn-01.*` |
| 05:22:08–05:24:33 | **Turn 2:** delegated approval; plan commit, baseline, RED, `[red]` commit, GREEN, checks (coverage measured), Prettier check denied, `[green]` commit with the run log; report status "not complete" | `session/turn-02.*` |
| after 05:24:33 | Supervisor verification; Prettier failures on 3 files fixed in a separate maintenance commit `d3f5d80` | `supervisor-verification/`, `git/diff-maintenance.patch` |

Skill run time: 3 m 48 s of model time (84.9 s + 143.5 s), 4 m 07 s wall-clock. CLI-reported cumulative cost $1.56.

## Outcome

- `src/lib/ranking/explain.ts`: pure `explainRank({ factors, matchType }, weights = DEFAULT_WEIGHTS)`, 44 lines.
- `src/lib/ranking/explain.test.ts`: 18 tests, `US-6 AC1 E1`–`E9`, including the recorded fixture through `rankListings` (E9).
- RED: `Error: Cannot find module './explain'`, with the 253 existing tests still passing. GREEN: 18/18, then 271/271.
- Coverage measured by the skill: overall 95.69/95.68/98/96.29 % (statements/branches/functions/lines); `src/lib/ranking` 100 % on all four.
- Formatting: the skill's `npx prettier --check` was denied ("This command requires approval"). The skill did not work around it, marked verification incomplete and reported "not complete", as V2 requires. The supervisor then ran Prettier: 3 of the 4 files failed and were formatted in `d3f5d80` (whitespace only).
- Skill run log, written by the skill during the run: `docs/plans/6-why-this-rank.run-log.md`.

## Files

| Path | What it is |
| --- | --- |
| `invocation/invocation-excerpt.sanitized.jsonl` | Transcript lines 4–5: the `<command-name>` message and the V2 skill expansion |
| `invocation/discovery-init.sanitized.json` | Selected `system/init` fields: `add-feature` in `slash_commands` and `skills` |
| `session/turn-0N.stream.sanitized.jsonl`, `turn-0N.meta.sanitized.txt` | Full stream-json output and runner metadata for each turn |
| `session/transcript.rendered.md` | Turns rendered by `docs/hw5/tools/render_stream.py` |
| `supervisor-verification/` | Checks run after the skill finished, including Prettier before and after the maintenance commit |
| `git/` | Log, diff stat and patch of the skill's commits, the maintenance patch and per-commit stats |
| `DELEGATED-APPROVALS.md` | The single approval given on the user's behalf |
| `COMPARISON.md` | V1 vs V2 measured results and W1–W5 verdicts |

Redactions follow the same rules and script as Task 1 (`../task-1-v1/REDACTIONS.md`): home and temp paths replaced, `rate_limit_event` lines dropped (2 in turn 1, 1 in turn 2), the full session transcript kept outside the repository. No credentials or email addresses were found.

## Human interventions

None. The CLI was still signed in from Phase 2.
