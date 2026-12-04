# Skill V1 discovery evidence (Phase 1)

## Automated check (2026-12-04 05:11 UTC)

Command, run from the repository root with the Claude Code 2.1.335 binary bundled in the desktop app:

```bash
claude -p "Reply with the single word OK. Do not use any tools." --max-turns 1 --debug-file <scratchpad>/debug.log
```

`discovery-debug-excerpt.sanitized.log` holds the three skill-loading lines from that debug log, with their original line numbers. The only change is that the local home-directory path was replaced with `<HOME>` (see `../REDACTIONS.md`). They show that Claude Code scanned this project's `.claude/skills` folder and loaded `project: 1` skill. That folder contains only `add-feature/SKILL.md`.

Limits of this check:

- The CLI was not signed in on its own (it reported "Not logged in"), so no model turn ran. The check only covers loading the skill, not invoking it.
- The debug log does not print skill names, so it doesn't show `/add-feature` by name.
- The full debug log stayed in the session scratchpad and was not copied here, because it also contains authentication error lines.

## Manual check (to be done by the user)

In a new Claude Code session opened in `DealPilot-HW5`, type `/` and confirm that **add-feature** appears with its description. You can also run `/skills`. Save a screenshot as `docs/hw5/evidence/skill-v1/slash-menu.png`.

## V1 snapshot

`docs/hw5/skills/SKILL-v1.md` is a byte-identical copy of `.claude/skills/add-feature/SKILL.md`, confirmed with `cmp` after Prettier formatting. SHA-256: `53c1d899d2c0f9ccca88994f29aeeef7d98744650ca7b9307be16a3e1e84abef`. The check was first run at 05:10 UTC on the version before Prettier (`3a0c63e9…`). Prettier changed only whitespace, and the check was re-run at 05:11 UTC on this final file; the excerpt comes from that second run.
