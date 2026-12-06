# HW5 submission index

- **Assignment:** HW5, custom Claude Code skill and MCP integration
- **Student:** Yuqi Cao (Collins)
- **Repository (personal fork of the team project):** https://github.com/CollinsCao/DealPilot
- **Branch:** https://github.com/CollinsCao/DealPilot/tree/feat/hw5-custom-skill-mcp
- **Snapshot verified at publication:** commit `e2c9595`. https://github.com/CollinsCao/DealPilot/tree/e2c9595bbf2ef89a6db41af01d4f316aef14508e. This index was added in the commit after it.

## Direct links

| Item                                       | URL                                                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| HW5 README (start here)                    | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/README.md                        |
| Active skill (V2)                          | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/.claude/skills/add-feature/SKILL.md       |
| Skill V1 (archived)                        | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/skills/SKILL-v1.md               |
| Skill V2 (archived)                        | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/skills/SKILL-v2.md               |
| Iteration report                           | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/skills/iteration-report.md       |
| V1 vs V2 comparison                        | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/evidence/task-2-v2/COMPARISON.md |
| MCP setup                                  | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/MCP-SETUP.md                     |
| MCP demonstration                          | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/MCP-DEMONSTRATION.md             |
| Retrospective (PDF, 2 pages)               | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/retrospective.pdf                |
| Final verification                         | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/evidence/final-audit/README.md   |
| Submission checklist and rubric self-audit | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/submission-checklist.md          |
| Known limitations                          | https://github.com/CollinsCao/DealPilot/blob/feat/hw5-custom-skill-mcp/docs/hw5/KNOWN-LIMITATIONS.md             |

## Final verification

| Check                             | Result                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Tests                             | 271/271 pass; the 242 baseline tests pass unchanged                                                           |
| Coverage                          | `src/lib/ranking` 100 %; overall 95.69 % statements, 95.68 % branches, 98 % functions, 96.31 % lines          |
| Lint, typecheck, production build | Pass                                                                                                          |
| Formatting                        | All changed files pass Prettier                                                                               |
| Dependencies and settings         | No new dependencies; no settings or CI changes; no unrelated source changes                                   |
| Skill snapshots                   | V1 SHA-256 `53c1d899…4abef`; V2 SHA-256 `3e865429…dbaa`                                                       |
| Skill invocations                 | Both tasks ran through the real `/add-feature` slash command; the transcripts show the `<command-name>` lines |
| MCP                               | 73 real `mcp__playwright__*` tool calls, 0 denials                                                            |

## Known limitations relevant to grading

- **MCP project approval.** Playwright MCP was registered with `claude mcp add --scope project` (`@playwright/mcp@0.0.86`), but its persistent project approval is still pending. With the author's authorization, the demo sessions loaded the committed `.mcp.json` per run with the documented `--mcp-config .mcp.json --strict-mcp-config` flags. That is not the same as project approval.
- **MCP demo runs.** Three runs together cover the 12-step flow; no single run passed all 12 as scripted:
  - Run 1, server on `127.0.0.1`: the magic-link callback went to the wrong host.
  - Run 2: a reused link was rejected on the server, but a still-signed-in user sees "You're signed in".
  - Run 3: the expected error appears when signed out.
- **W4 formatting.** Only partly resolved: the skill's Prettier check was denied in a resumed headless turn, and formatting was fixed in separate, labeled maintenance commits.
- **Delegated approvals.** The approvals at the skill's stops were given by a supervising Claude Code session under the author's authorization. They are recorded in each task's `DELEGATED-APPROVALS.md`.
