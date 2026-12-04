# Task 1 evidence redactions

The fork is public, so every file in this folder was produced from the originals by `docs/hw5/tools/sanitize.py`. That script only makes the replacements below; it rewords nothing. The unedited originals are kept on the author's machine, outside the repository.

## Replacements

| Pattern | Replaced with | Why |
| --- | --- | --- |
| A macOS home folder path (`/Users/<name>`), and the same in Claude's project-folder names (`-Users-<name>-`) | `<HOME>` / `-<HOME>-` | Local user name |
| `/private/tmp/claude-<uid>` | `<TMP>` | Local user id |
| `/tmp/cc-socks/<pid>.sock` | `<SOCKET>` | Local process detail |
| Personal and school email addresses | `<EMAIL>` | Personal information (none were found in the committed files) |
| Private LAN IPv4 addresses | `<LAN-IP>` | Network detail (none found) |
| `sk-ant-…` keys, claude.ai OAuth URLs | `<API-KEY>`, `<OAUTH-URL>` | Credentials (none found) |

The commit author address `227663231+CollinsCao@users.noreply.github.com` is GitHub's public noreply address and is left as is.

## Removed or not committed

- **`rate_limit_event` lines**: one per turn, dropped from the stream-json files. They describe the account's usage limits, not the task.
- **The full session transcript** (`~/.claude/projects/…/16ebd418-….jsonl`) is not committed. It holds the CLI's loaded context, which includes account details unrelated to the task. Only lines 4–5, which show the slash-command invocation and skill expansion, are committed (`invocation/invocation-excerpt.sanitized.jsonl`). The same assistant messages, tool calls and tool results are all in the stream-json files.
- **`system/init`**: only selected fields are committed (`invocation/discovery-init.sanitized.json`). The full event is in each `turn-0N.stream.sanitized.jsonl`, with paths replaced.
- **Attempt 1**: only the first message and the tool-call list are committed. Tool results are left out because they repeat repository files.
- **Thinking blocks** are left out of `transcript.rendered.md` only. They are still in the stream-json files as Claude Code emitted them.

## Not changed

Timestamps, line numbers, test counts, coverage figures, exit codes, commit SHAs, error messages and permission-denial texts are unchanged.
