# Playwright MCP evidence (Phase 5)

Sanitized copies of the MCP setup and demonstration records. The write-up is `../../MCP-DEMONSTRATION.md`; the setup steps are `../../MCP-SETUP.md`. All times are UTC (the runs were on 2026-12-06 UTC, the evening of 2026-12-05 local time).

| Path | What it is |
| --- | --- |
| `setup/01-mcp-add.sanitized.txt` | The `claude mcp add --scope project` command and its output (exit 0) |
| `setup/02-mcp-get-after-add.txt`, `03-mcp-get-later.txt` | `claude mcp get playwright`: project scope, "Pending approval" (see `KNOWN-LIMITATIONS.md` item 8) |
| `setup/04-mcp-list-playwright-line.txt` | The playwright line of `claude mcp list` only; the full list names the user's unrelated connectors |
| `setup/05-package-identity.txt` | `npm view @playwright/mcp@0.0.86`: name, version, repository, license, integrity |
| `setup/06-db-migrate.txt` | `prisma migrate deploy` of the team's existing migration into the demo database |
| `setup/07-connectivity-check.stream.sanitized.jsonl` | A session that loaded `.mcp.json`: `system/init` shows `playwright` `connected` and 25 `mcp__playwright__*` tools |
| `run-1-127.0.0.1/`, `run-2-localhost/`, `run-3-reuse-signed-out/` | Each demo session: `demo.stream.sanitized.jsonl` (full stream-json), `demo.rendered.md`, `demo.meta.txt`, `prompt-template.md`, `screenshots/` (unchanged PNGs from the MCP server) |
| `cleanup.txt` | Deleting the demo rows and stopping the database |

Redactions: magic-link tokens (`<MAGIC-LINK-TOKEN>`), Auth.js cookie values (`<COOKIE>`), home and temp paths (`<HOME>`, `<TMP>`), and `rate_limit_event` lines, by `docs/hw5/tools/sanitize.py`. The dev server logs, `.playwright-mcp/` output and full `mcp list` output were not committed. The originals are kept outside the repository with a `SHA256SUMS` file.
