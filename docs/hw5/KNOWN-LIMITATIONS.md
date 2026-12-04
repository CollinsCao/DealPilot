# Known limitations (recorded at Phase 1 closeout)

These were found during Phases 0 and 1 and left unchanged on purpose, because fixing them is outside the HW5 scope.

1. **Malformed permission rule.** The `ask` rule `Bash(npx create-*:*)` in the team's `.claude/settings.json` is malformed. Claude Code reports that it matches only a literal `*`, so it never triggers. The file is unchanged.
2. **Dev-only dependency security warning.** `npm ci` reports 1 critical audit finding (`cross-spawn` 7.0.6, pulled in through `eslint`). It affects development tooling only. No dependency was upgraded.
3. **Existing Prettier warnings.** `prettier --check .` flags eight files that predate HW5 (`CLAUDE.md`, `README.md`, `docs/PRD.md`, `docs/architecture.md`, `docs/claude-code-setup.md`, `docs/design/DESIGN.md`, `docs/plans/2-source-adapters.md`, `docs/plans/8-sign-in.md`). They were not reformatted. HW5 adds one narrowly scoped `.prettierignore` entry, `docs/hw5/evidence`, so captured evidence is never reformatted. Application source is still checked.
