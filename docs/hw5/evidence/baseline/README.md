# Baseline evidence (Phase 0)

Raw output captured during Phase 0 on 2026-12-04 at about 05:05 UTC (2026-12-03 21:05 PST). Each file holds the stdout and stderr of one command, redirected to a log in the Claude Code session scratchpad and copied here in Phase 1. They were checked for credentials before being copied. Files named `*.sanitized.*` are sanitized copies: the local home-directory path and a LAN IP address were replaced with placeholders (see `../REDACTIONS.md`). All other files are unedited.

- Commit: `1e6ea729c197b010d7800aa20db8aefcc5504044` (upstream `main`, merge of PR #5), branch `feat/hw5-custom-skill-mcp`
- Environment: macOS (Darwin 24.6.0), Node v24.14.0, npm 11.9.0, Claude Code 2.1.335

| File                    | Command                                                      | Result                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm-ci.log`            | `npm ci`                                                     | exit 0; 456 packages; 1 critical audit finding (`cross-spawn` 7.0.6 via eslint, dev only)                                                                             |
| `test.sanitized.log`              | `npm test`                                                   | 12 files, 242 tests, 242 passed, 0 failed, 0 skipped                                                                                                                  |
| `coverage.sanitized.log`          | `npm run test:coverage`                                      | statements 94.87%, branches 95.12%, functions 97.43%, lines 95.62% (the text reporter hides files at 100%)                                                            |
| `coverage-summary.sanitized.json` | `npx vitest run --coverage --coverage.reporter=json-summary` | `src/lib/ranking/{score,rank,badges}.ts` are at 100% on all four metrics                                                                                              |
| `lint.log`              | `npm run lint`                                               | exit 0                                                                                                                                                                |
| `typecheck.log`         | `npm run typecheck`                                          | exit 0                                                                                                                                                                |
| `build.log`             | `npm run build`                                              | exit 0                                                                                                                                                                |
| `start.sanitized.log`             | `npx next start -p 3107` (smoke test, then stopped)          | `/` 200, `/sign-in` 200, `/wishlist` 307 to `/sign-in`, `/results` and `/compare` 404. Auth.js `UntrustedHost` errors are expected in production mode with no `.env`. |

The HTTP status codes for the smoke test were printed to the Claude Code session, not to `start.sanitized.log`. The native session record for this phase is the Claude Code session that ran Phase 0.
