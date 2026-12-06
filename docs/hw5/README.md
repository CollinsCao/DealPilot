# HW5: custom skill and MCP integration for DealPilot

This folder holds the HW5 work on the DealPilot repository (a fork of the team project, branch `feat/hw5-custom-skill-mcp`):

1. A reusable Claude Code skill, `/add-feature`, improved from V1 to V2 based on evidence from two real development tasks.
2. A Playwright MCP integration, demonstrated on the app's sign-in and route-guard flow.
3. A retrospective.

The work was done by Claude Code sessions under the author's direction. A supervising Claude Code session ran the skill headlessly, answered the skill's approval stops on the author's behalf (recorded as delegated, never as a personal review), verified the results and wrote these documents. See the "How this was produced" section below.

## Where to find things

| What                                      | Where                                                                                                                                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The skill (active, V2)**                | [`.claude/skills/add-feature/SKILL.md`](../../.claude/skills/add-feature/SKILL.md)                                                                                                           |
| Skill V1 and V2 archives, hashes, diff    | [`skills/SKILL-v1.md`](skills/SKILL-v1.md), [`skills/SKILL-v2.md`](skills/SKILL-v2.md), [`skills/SHA256SUMS`](skills/SHA256SUMS), [`skills/SKILL-v1-to-v2.diff`](skills/SKILL-v1-to-v2.diff) |
| Why V2 changed (rationale)                | [`skills/iteration-report.md`](skills/iteration-report.md), from [`skill-v1-evaluation.md`](skill-v1-evaluation.md) (weaknesses W1–W5)                                                       |
| **Skill V1 invocation** (Task 1)          | [`evidence/task-1-v1/invocation/`](evidence/task-1-v1/invocation/): the `<command-name>/add-feature</command-name>` transcript line and `add-feature` in the session's `skills` list         |
| **Skill V2 invocation** (Task 2)          | [`evidence/task-2-v2/invocation/`](evidence/task-2-v2/invocation/)                                                                                                                           |
| **Task 1:** US-4 AC1 weight presets (V1)  | [`evidence/task-1-v1/README.md`](evidence/task-1-v1/README.md); code `src/lib/ranking/presets.ts`, 11 tests; plan `docs/plans/4-weight-presets.md`                                           |
| **Task 2:** US-6 AC1 "Why this rank" (V2) | [`evidence/task-2-v2/README.md`](evidence/task-2-v2/README.md); code `src/lib/ranking/explain.ts`, 18 tests; plan and skill run log in `docs/plans/6-why-this-rank*.md`                      |
| RED and GREEN results                     | Each task's `session/transcript.rendered.md` and `git/` (`[red]` commits `2fd5423`, `593aa20`; `[green]` commits `357727f`, `cc2b789`)                                                       |
| **V1 vs V2 comparison**                   | [`evidence/task-2-v2/COMPARISON.md`](evidence/task-2-v2/COMPARISON.md)                                                                                                                       |
| **MCP configuration**                     | [`.mcp.json`](../../.mcp.json), [`MCP-SETUP.md`](MCP-SETUP.md), [`evidence/mcp/setup/`](evidence/mcp/setup/)                                                                                 |
| **MCP tool calls and browser demo**       | [`MCP-DEMONSTRATION.md`](MCP-DEMONSTRATION.md), [`evidence/mcp/`](evidence/mcp/) (streams, rendered transcripts, screenshots)                                                                |
| **Final verification**                    | [`evidence/final-audit/`](evidence/final-audit/)                                                                                                                                             |
| Baseline before HW5                       | [`evidence/baseline/`](evidence/baseline/) (242 tests passing)                                                                                                                               |
| Retrospective                             | [`retrospective.md`](retrospective.md) and `retrospective.pdf`                                                                                                                               |
| Submission checklist and rubric audit     | [`submission-checklist.md`](submission-checklist.md)                                                                                                                                         |
| Known limitations                         | [`KNOWN-LIMITATIONS.md`](KNOWN-LIMITATIONS.md)                                                                                                                                               |
| Tools used to run and sanitize            | [`tools/`](tools/) (`run-turn.sh`, `sanitize.py`, `render_stream.py`, MCP demo prompts)                                                                                                      |

## Results at a glance

|                        | Result                                                                                                                                                                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tests                  | 271/271 pass: the 242 baseline tests unchanged, plus 11 (Task 1) and 18 (Task 2)                                                                                                                                                        |
| Coverage               | Overall 95.69 % statements, 95.68 % branches, 98 % functions, 96.31 % lines; `src/lib/ranking` 100 % on all four. Requirements are ≥ 70 % and ≥ 90 %                                                                                    |
| Lint, typecheck, build | Pass                                                                                                                                                                                                                                    |
| Formatting             | All 18 non-evidence files HW5 added or changed pass `prettier --check`                                                                                                                                                                  |
| Dependencies           | `package.json` and `package-lock.json` unchanged                                                                                                                                                                                        |
| Skill V1 → V2          | Permission denials 9 → 1, approval stops 2 → 1, coverage measured by the skill no → yes, skill-written run log no → yes. W1, W2, W3 and W5 resolved; W4 partly                                                                          |
| MCP                    | `@playwright/mcp@0.0.86` registered with `claude mcp add --scope project`. Three demo sessions made 73 `mcp__playwright__*` calls with 0 denials. The 12-step sign-in and route-guard flow was demonstrated, with two findings recorded |

## How this was produced

- **Skill runs.** Both tasks were real `/add-feature` invocations through the Claude Code CLI (`claude -p "/add-feature …"`), not simulations. The same runner, model (`claude-opus-5-5`), permission mode and allow list were used for both tasks. A first attempt from a desktop side session didn't invoke the skill and is kept as failed attempt 1.
- **Approvals.** Every approval the skill asked for was given by the supervising session under the author's standing authorization. The exact text is in each task's `DELEGATED-APPROVALS.md`. No push, dependency, settings or scope change was approved.
- **Corrections after a skill run** are separate, labeled maintenance commits (`ba69e65`, `d3f5d80`, Prettier only). The skill's own commits were not changed.
- **MCP.** The project server was registered with `claude mcp add`. Its one-time interactive approval was not completed. With the author's authorization, the demo sessions loaded the same `.mcp.json` with `--mcp-config` (`KNOWN-LIMITATIONS.md` item 8).
- **Evidence.** Committed files are sanitized copies, with home paths, magic-link tokens, cookies and rate-limit events removed (`evidence/REDACTIONS.md`, `tools/sanitize.py`). The original transcripts and logs are kept outside the repository with `SHA256SUMS` files.
- **Git identity.** Commits use `Collins Cao <227663231+CollinsCao@users.noreply.github.com>`. The noreply address was derived from the authenticated GitHub account's id and login, not confirmed through the account email endpoint, which needs a scope the CLI token lacks. Inherited team history was not rewritten.
