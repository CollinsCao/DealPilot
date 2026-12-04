# Known limitations (recorded at Phase 1 closeout)

These were found during Phases 0 and 1 and left unchanged on purpose, because fixing them is outside the HW5 scope.

1. **Malformed permission rule.** The `ask` rule `Bash(npx create-*:*)` in the team's `.claude/settings.json` is malformed. Claude Code reports that it matches only a literal `*`, so it never triggers. The file is unchanged.
2. **Dev-only dependency security warning.** `npm ci` reports 1 critical audit finding (`cross-spawn` 7.0.6, pulled in through `eslint`). It affects development tooling only. No dependency was upgraded.
3. **Existing Prettier warnings.** `prettier --check .` flags eight files that predate HW5 (`CLAUDE.md`, `README.md`, `docs/PRD.md`, `docs/architecture.md`, `docs/claude-code-setup.md`, `docs/design/DESIGN.md`, `docs/plans/2-source-adapters.md`, `docs/plans/8-sign-in.md`). They were not reformatted. HW5 adds one narrowly scoped `.prettierignore` entry, `docs/hw5/evidence`, so captured evidence is never reformatted. Application source is still checked.
4. **`npm run test:*` rule does not cover `npm run test:coverage`.** In the Task 1 headless run, `npm run test:coverage` was denied even though `Bash(npm run test:*)` is in the allow list. `npx vitest run --coverage` is allowed through `Bash(npx vitest:*)`. The settings are unchanged; see `skill-v1-evaluation.md` W1.
5. **Task 1 files are not Prettier-formatted.** `src/lib/ranking/presets.ts` and `docs/plans/4-weight-presets.md` fail `prettier --check` (whitespace only). They were left as Skill V1 produced them, so the evidence stays accurate; see `skill-v1-evaluation.md` W4.
6. **Desktop side sessions cannot run a slash command.** The desktop app wraps a side session's first prompt in a brief, so Task 1 ran through the bundled CLI (`claude -p`) instead. The CLI needed one sign-in by the user.
