# HW5 Retrospective: a custom `/add-feature` skill and Playwright MCP in DealPilot

Yuqi Cao (Collins) · December 2026

_How this was written: Claude Code drafted this from the HW5 evidence, and every figure comes from the committed logs. The skill runs, the MCP demo and the approvals at each stop were carried out by Claude Code sessions under my authorization; I did not review each step by hand. The evidence is in `docs/hw5/`._

## 1. How the custom skill changed the workflow

`/add-feature <story> [AC] <description>` (`.claude/skills/add-feature/SKILL.md`) packages DealPilot's feature routine as one slash command: read the PRD story, inspect the repository, write testable criteria and a plan and stop for approval, commit a failing `[red]` test and confirm why it fails, write the minimum `[green]` code, refactor, run the checks and report. Before the skill, each step had to be requested and checked in conversation. With it, one command produced the whole sequence, including a plan file and conventional commits, for two real stories: **Task 1 (V1)**, US-4 AC1 weight presets with 11 tests, and **Task 2 (V2)**, US-6 AC1 "Why this rank" explanations with 18 tests and four documented spec decisions. In both runs, RED failed for the expected reason (missing module), and no existing test was touched.

The more useful part was the iteration. V1 worked, but the Task 1 transcript showed five weaknesses: coverage never ran because `npm run test:coverage` was denied three times (W1); `cd … &&` commands caused 7 of 9 permission denials (W2); asking before every commit added an approval stop (W3); there was no formatting step, and two new files failed Prettier (W4); and the skill left no record of its own run (W5). V2 changed only what that evidence supported. It names a coverage command the project already allows, adds rules for running one command at a time, asks once for the plan and a commit policy, adds a Prettier check limited to the task's files, and keeps a run log.

On Task 2, denials fell from 9 to 1, approval stops from 2 to 1, coverage was measured inside the run (ranking 100 %), and the skill wrote its own timestamped run log. W4 was only partly fixed: the Prettier step ran as designed, but the command was denied in a resumed headless turn. The skill correctly reported "not complete", and formatting was fixed in a separate maintenance commit. Model time and cost rose (3 m 48 s vs 2 m 30 s, $1.56 vs $1.09), but Task 2 was larger (9 criteria vs 5), so this says nothing about V2's speed.

What became easier: starting a story, keeping TDD honest (RED is verified before GREEN), and checking afterwards what happened, because the run log and report list every command, denial and result. The evidence supports the skill for library-level stories like these two, where the work is a pure function with unit tests. It has not been tried on UI pages or route handlers.

## 2. What MCP integration enabled

Before HW5, Claude's checks stopped at Vitest: pure functions and mocked boundaries. Registering Microsoft's Playwright MCP server (`claude mcp add --scope project`, pinned to `@playwright/mcp@0.0.86`) gave a Claude session a real browser. Through 25 `mcp__playwright__*` tools it could navigate, type, click, and read accessibility snapshots and screenshots.

Three headless sessions made 73 such calls with no permission denials. Between them they covered the 12-step sign-in and route-guard flow: signed-out state, `/wishlist` redirect to sign-in, magic-link request and confirmation, opening the dev link to reach an authenticated `/wishlist`, link reuse, 403 on `/admin` for a shopper, and sign-out. No single run passed all 12 steps as scripted: run 1 failed at step 7 (wrong host), run 2 failed at step 9 (the page shown for a reused link), and run 3 showed the expected reused-link error after sign-out. Together these check the chain that unit tests cannot reach: the proxy redirect, the server action, the Auth.js email callback, database sessions, the forbidden boundary and session deletion.

It also found real issues, from evidence rather than assumptions:

- **Wrong host.** With the dev server bound to `127.0.0.1`, the magic-link callback redirected to `localhost` and lost the `/wishlist` return path. On `localhost`, the documented URL, it worked, and the setup guide now says so.
- **No error for a signed-in user.** A reused link was rejected on the server in every run. But a user who is still signed in sees "You're signed in", not the PRD's expired-link error, because the sign-in view checks the session first. This is recorded as a product question for the team, not changed.

Tokens are redacted in the evidence, the dev log is not committed, and the demo user was deleted.

## 3. Limitations

- **Human review was delegated.** Approvals were given by the supervising Claude session under my standing authorization and are logged in `DELEGATED-APPROVALS.md`.
- **The skill's tool grants didn't apply in a resumed headless turn.** That is why the Prettier check was denied. A narrow project allow rule would fix it, but that is a change to team settings.
- **The project MCP server still shows "Pending approval".** The persistent project approval was never given. With my authorization, the demo sessions loaded the same `.mcp.json` for each run with the documented `--mcp-config` flag. That is not the same as approving the server for the project.
- **The comparison is small.** It covers two tasks of different sizes, and V2 also adds a tool list, so the effect of the instruction changes isn't isolated.

## 4. What to build next with hooks, sub-agents and skills

- **Hooks:** a `PostToolUse` hook on `Edit`/`Write` that runs `prettier --write` on the edited file, and a `Stop` hook that runs lint, typecheck and tests. This closes the W4 gap without depending on a skill step that can be denied.
- **Sub-agent:** a read-only spec reviewer that checks a plan against PRD, DESIGN and CLAUDE.md before the approval stop. It would catch contradictions like the four US-6 decisions from a fresh context.
- **Skill plus MCP:** an `/e2e-check <flow>` skill that turns a working MCP walkthrough like this one into a committed Playwright spec in `e2e/`, so the check runs in CI on every change.

The formatting hook comes first in this order because it addresses W4, the one weakness V2 left partly resolved.
