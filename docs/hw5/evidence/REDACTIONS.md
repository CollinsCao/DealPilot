# Evidence redactions

The fork that holds this branch is public, so the evidence was reviewed for sensitive content before it was committed (Phase 1 closeout, 2026-12-04 UTC).

## What was found

- No credentials, authentication tokens, magic links, session cookies, email addresses or `.env` values.
- The absolute local home-directory path, which includes the local macOS user name, in five files.
- A private LAN IP address in the `next start` banner (`- Network:` line).

## What was changed

Two literal string replacements were applied with `sed`, and nothing else:

| Original text                     | Replaced with |
| --------------------------------- | ------------- |
| the home-directory prefix `/Users/<name>` | `<HOME>`      |
| the LAN IPv4 address              | `<LAN-IP>`    |

Line counts, line order, timestamps, numbers, exit results and error messages are unchanged. The technical meaning of each log is the same as in the original.

| Committed sanitized copy                          | Replaces original               |
| ------------------------------------------------- | ------------------------------- |
| `baseline/coverage-summary.sanitized.json`        | `coverage-summary.json`         |
| `baseline/coverage.sanitized.log`                 | `coverage.log`                  |
| `baseline/test.sanitized.log`                     | `test.log`                      |
| `baseline/start.sanitized.log`                    | `start.log`                     |
| `skill-v1/discovery-debug-excerpt.sanitized.log`  | `discovery-debug-excerpt.log`   |

All other evidence files are committed unedited. The two README files were updated only to point to the new file names and to describe this redaction.

## Originals

The unedited originals are kept on the author's machine, outside the repository, together with a `SHA256SUMS` file, and are available to the grader on request. They are not committed.
