# Skill V1 (Task 1) vs Skill V2 (Task 2): measured results

Both runs used the same runner, CLI version, model, permission mode and `--allowedTools` list, and the same delegation policy. The tasks differ (Task 2 is larger: 9 criteria and 18 tests against 5 and 11), so time, turns and cost are reported but not used as evidence that V2 is faster or cheaper. All numbers come from the stream-json `result` events, the transcripts and the supervisor's checks.

| Measure | V1 / Task 1 | V2 / Task 2 | Source |
| --- | --- | --- | --- |
| Real slash-command invocation | yes (`<command-name>/add-feature`) | yes, plus a `command_permissions` attachment with V2's `allowed-tools` | `invocation/` in each folder |
| Permission denials | 9 (7 compound `cd …` commands, 1 `git -C`, 1 `npm --prefix`; 3 of the 9 were coverage attempts) | 1 (`npx prettier --check`) | `permission_denied` events |
| Skill stops for approval | 2 (plan; `[red]` commit) | 1 (plan + D1–D4 + commit policy) | turn reports |
| Delegated approval messages | 2 | 1 | `DELEGATED-APPROVALS.md` |
| Coverage measured by the skill | no: `npm run test:coverage` denied 3 times | yes: `npx vitest run --coverage`, overall and a scoped ranking run (100 %) | turn 3 / turn 2 reports, run log |
| Formatting checked by the skill | no step in V1; an ad hoc attempt was denied | step present; command denied; reported "not complete" | reports; run log step 10 |
| Formatting failures found afterward | 2 files | 3 files | `supervisor-verification/prettier-new-files.sanitized.log` |
| Skill-written run log | none | `docs/plans/6-why-this-rank.run-log.md`, steps 1–12 with UTC times | repo |
| Human interventions | 1 (CLI sign-in, environment) | 0 | READMEs |
| Model turns | 31 (14 + 5 + 12) | 46 (16 + 30) | `result.num_turns` |
| Tool calls | 28 | 44 | stream-json |
| Model time | 2 m 30 s | 3 m 48 s | `result.duration_ms` |
| Wall-clock, first prompt to report | 3 m 07 s | 4 m 07 s | runner metadata |
| CLI-reported cost (cumulative) | $1.09 | $1.56 | `result.total_cost_usd` |
| Acceptance criteria | 5 (P1–P5), 11 tests, all pass | 9 (E1–E9) + 4 approved decisions, 18 tests, all pass | test files |
| RED for the expected reason | yes (missing module) | yes (missing module) | reports |
| Regression | 253/253 | 271/271; the 253 earlier tests unchanged | supervisor `test` logs |
| Completion report accurate | yes; said coverage unconfirmed | yes; said "not complete" because of formatting; all figures match the supervisor's run | reports vs `supervisor-verification/` |

## W1–W5 verdicts

| Weakness | Verdict | Evidence |
| --- | --- | --- |
| **W1** coverage | **Resolved.** The skill ran `npx vitest run --coverage` under the team's existing `Bash(npx vitest:*)` rule, recorded the overall figures, and ran a scoped check to show `src/lib/ranking` at 100 %. The fallback was not needed, so it was not exercised. | Task 2 run log, step 10 |
| **W2** command style | **Resolved.** Every command was a single command from the repo root; there were no `cd` prefixes and no compound-command denials (7 → 0; all denials 9 → 1). The one remaining denial was not a style problem. One unquoted zsh glob failed in the shell and was fixed by quoting, not by working around a rule. | `permission_denied` events; run log step 10 |
| **W3** approval efficiency | **Resolved.** One stop covered the plan, the spec decisions and the commit policy; the skill made all three commits without asking again and stopped short of anything outside the policy. The skill also moved its step-1 spec questions into this same stop, and said so in its report. | turn 1 report; Task 2 `DELEGATED-APPROVALS.md` |
| **W4** formatting | **Partially resolved.** The step exists and the skill followed it correctly: it scoped the check to the task's four files, did not run `npm run format` (which would touch the whole repo), and reported "not complete". But the command was denied, so formatting was not verified inside the run and 3 files had to be fixed afterward (`d3f5d80`). The transcript shows V2's `allowed-tools` was registered in turn 1 (`command_permissions` attachment), yet the command was denied in turn 2, which was a `--resume`d turn. The likely cause is that a skill's tool grants apply only to the turn that invoked it; this was observed, not confirmed in documentation. | turn 2 `permission_denied` event; transcript line 11 (original, outside the repo) |
| **W5** evidence | **Resolved.** The run log has every step with UTC times, exact commands, outcomes, the denial and the retry, labeled as the skill's summary rather than the transcript. Its figures match the supervisor's checks. | `docs/plans/6-why-this-rank.run-log.md` |

## Observations for a possible V3 (not implemented)

- Make the Prettier step work in resumed or headless sessions. The skill cannot do this alone. A narrow project allow rule (`Bash(npx prettier --check:*)`) would need a settings change, which is the team's decision, so it is recorded in `KNOWN-LIMITATIONS.md`.
- Run the formatting check before the `[green]` commit, so a formatting fix lands in the same commit and doesn't need a later maintenance commit.
