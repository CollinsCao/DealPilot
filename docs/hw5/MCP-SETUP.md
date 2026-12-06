# Playwright MCP setup (reproducible)

This connects Claude Code to Microsoft's Playwright MCP server, so a Claude session can drive a real browser against the local DealPilot app through `mcp__playwright__*` tools. It adds no application dependency: the server is fetched by `npx` at a pinned version and runs outside the app.

## What was verified

| Item         | Value                                                                                                                          | Evidence                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Package      | `@playwright/mcp@0.0.86`, Apache-2.0, repository `github.com/microsoft/playwright-mcp`, npm integrity `sha512-4SL9OSIN…gCoA==` | `evidence/mcp/setup/05-package-identity.txt`         |
| Claude Code  | 2.1.335 (the desktop app's bundled CLI)                                                                                        | `evidence/mcp/setup/01-mcp-add.sanitized.txt`        |
| Registration | `claude mcp add --scope project …`, exit 0, wrote `.mcp.json`                                                                  | `setup/01-mcp-add.sanitized.txt`                     |
| Scope        | "Project config (shared via .mcp.json)"                                                                                        | `setup/02-mcp-get-after-add.txt`                     |
| Connection   | `"status": "connected"` for `playwright` in the session's `system/init` event; 25 `mcp__playwright__*` tools discovered        | `setup/07-connectivity-check.stream.sanitized.jsonl` |
| Use          | 73 real `mcp__playwright__*` tool calls in three demo sessions, 0 permission denials                                           | `MCP-DEMONSTRATION.md`                               |

## 1. Register the server (done once, committed)

From the repository root:

```bash
claude mcp add --scope project playwright -- npx -y @playwright/mcp@0.0.86 --headless --isolated --output-dir .playwright-mcp
```

This writes `.mcp.json`:

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@playwright/mcp@0.0.86",
        "--headless",
        "--isolated",
        "--output-dir",
        ".playwright-mcp"
      ],
      "env": {}
    }
  }
}
```

- The version is pinned, so every teammate runs the same server.
- `--headless` runs the browser without a window. `--isolated` keeps the browser profile in memory, so no cookies or sessions are written to disk.
- `.playwright-mcp/` (page snapshots, console logs) is in `.gitignore`. Its logs can contain request URLs, so keep it out of commits.
- Playwright MCP uses the installed Google Chrome by default. If Chrome is missing, the server's own `browser_install` tool can install a browser.

Check the registration:

```bash
claude mcp get playwright
```

## 2. Approve the project server

Claude Code doesn't start servers from a shared `.mcp.json` until each user approves them. Until then, `claude mcp list` shows `⏸ Pending approval`. To approve it for interactive use, run `claude` in the repository and accept the playwright server when prompted, or use `/mcp` inside a session.

**What happened in this project:** the interactive approval was not completed on this machine. The supervising session did not click through the prompt itself, because accepting a permission prompt is the user's decision. `claude mcp get playwright` therefore still reports "Pending approval" (`setup/03-mcp-get-later.txt`). After the user authorized use of this server in chat, the demo sessions loaded the same committed file with Claude Code's documented per-run flag:

```bash
claude -p "<prompt>" --mcp-config .mcp.json --strict-mcp-config …
```

`--mcp-config` loads servers from the given file for that run only. `--strict-mcp-config` ignores every other MCP configuration. No approval record or setting was changed.

## 3. Start the local app

The demo needs PostgreSQL and the dev server. Secrets are passed as environment variables to the process, not written to a file. The project's permissions block `.env` reads and edits, and there is no `.env.example`.

```bash
docker compose up -d db
DATABASE_URL=postgresql://dealpilot:dealpilot@127.0.0.1:5432/dealpilot npx prisma migrate deploy
DATABASE_URL=postgresql://dealpilot:dealpilot@127.0.0.1:5432/dealpilot \
AUTH_SECRET="$(openssl rand -base64 32)" AUTH_TRUST_HOST=true \
EMAIL_FROM='DealPilot <no-reply@dealpilot.test>' \
npx next dev -H localhost -p 3000 > ../dev-server.log 2>&1
```

- The database credentials are the local-only defaults from `docker-compose.yml`.
- `AUTH_SECRET` is generated fresh for each run and never printed.
- In development, Auth.js prints the magic link to the server log instead of emailing it (`[auth] Magic link for …`). Keep the log outside the repository: it contains live sign-in links.
- **Use `localhost`, not `127.0.0.1`.** With `-H 127.0.0.1`, the magic-link callback redirected to `localhost:3000/` and dropped the `/wishlist` return path (demo run 1). On `localhost`, the documented dev URL, it works (run 2).

## 4. Run the demonstration

```bash
claude -p "$(sed -e "s|DEV_LOG_PATH|$PWD/../dev-server.log|g" -e "s|BASE_URL|http://localhost:3000|g" docs/hw5/tools/mcp-demo-prompt.md)" \
  --mcp-config .mcp.json --strict-mcp-config \
  --output-format stream-json --verbose --permission-mode default \
  --allowedTools "mcp__playwright__*" "Read($PWD/../dev-server.log)" > demo.stream.jsonl
```

The only tools the session may use are the Playwright MCP tools and a Read of the dev log, to fetch the magic link. Playwright MCP saved the requested screenshots in the working directory, not in `--output-dir`; move them out before committing.

## 5. Clean up

```bash
docker compose exec -T db psql -U dealpilot -d dealpilot -c "DELETE FROM \"VerificationToken\" WHERE identifier='shopper@dealpilot.test';" -c "DELETE FROM \"User\" WHERE email='shopper@dealpilot.test';"
docker compose stop db
```

Deleting the user cascades to its sessions and accounts (`evidence/mcp/cleanup.txt`: 0 users, sessions, accounts and tokens left). Then stop the dev server. The demo-only Docker volume `dealpilot-hw5_dealpilot-db` was left in place, now empty of demo rows; remove it with `docker volume rm dealpilot-hw5_dealpilot-db` if you don't need it.
