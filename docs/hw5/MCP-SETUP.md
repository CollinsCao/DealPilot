# Playwright MCP setup (reproducible)

This connects Claude Code to Microsoft's Playwright MCP server, so a Claude session can drive a real browser against the local DealPilot app through `mcp__playwright__*` tools. It adds no application dependency: `npx` fetches the server at a pinned version and runs it outside the app.

## What was done and verified

| Item                        | Value                                                                                                                                                           | Evidence (`docs/hw5/evidence/mcp/`)               |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Registration                | `claude mcp add --scope project playwright -- npx -y @playwright/mcp@0.0.86 --headless --isolated --output-dir .playwright-mcp`, exit 0, wrote `.mcp.json`      | `setup/01-mcp-add.sanitized.txt`                  |
| Package                     | `@playwright/mcp@0.0.86`, Apache-2.0, repository `github.com/microsoft/playwright-mcp`, npm integrity `sha512-4SL9OSIN…gCoA==`                                  | `setup/05-package-identity.txt`                   |
| Claude Code                 | 2.1.335. Its `--help` lists `--mcp-config` ("Load MCP servers from JSON files or strings") and `--strict-mcp-config` ("Only use MCP servers from --mcp-config") | `setup/08-cli-flags-help.txt`                     |
| Persistent project approval | **Still pending.** `claude mcp get playwright` reports "Project config (shared via .mcp.json)" and "⏸ Pending approval"                                         | `setup/02-…`, `setup/03-…`, `setup/04-…`          |
| Connection                  | In every session that loaded `.mcp.json` with `--mcp-config`, the `system/init` event lists `playwright` as `connected`, with 25 `mcp__playwright__*` tools     | `setup/07-…`, `run-*/demo.stream.sanitized.jsonl` |
| Use                         | **73 real MCP tool calls** in three demo sessions (29, 26 and 18), 0 permission denials                                                                         | `../../MCP-DEMONSTRATION.md`                      |

### Approval status and security model

Claude Code doesn't start servers listed in a repository's shared `.mcp.json` until the user approves them once. Cloning a repository therefore can't make Claude launch programs on its own. That one-time approval was **not** completed on this machine, and the supervising Claude session did not accept the prompt on the author's behalf.

After the author authorized use of this server in chat, the demo sessions loaded the same committed `.mcp.json` for each run with the documented `--mcp-config .mcp.json --strict-mcp-config` flags:

- `--mcp-config` starts only the servers in the file the person running the command names, and only for that run.
- `--strict-mcp-config` ignores every other MCP configuration.
- No approval record or setting was changed. The project's list of approved servers is still empty, and `claude mcp get` still says "Pending approval".

This is **not** the same as approving the server for the project. Loading a file explicitly for one run is a separate, documented mechanism, used here with the author's explicit authorization.

## Reproduce it (instructor)

Requirements: Node 24 (used here: v24.14.0), Docker, Google Chrome, and Claude Code signed in. Run everything from the repository root.

### 1. Clone the submitted branch

```bash
git clone --branch feat/hw5-custom-skill-mcp https://github.com/CollinsCao/DealPilot.git
```

```bash
cd DealPilot
```

### 2. Install application dependencies

```bash
npm ci
```

### 3. Configure the local environment

The app reads these variables. Export them in the shell that starts the app; no `.env` file is needed. The database values are the local-only defaults from `docker-compose.yml`. `AUTH_SECRET` is generated fresh and never printed.

```bash
export DATABASE_URL=postgresql://dealpilot:dealpilot@127.0.0.1:5432/dealpilot AUTH_TRUST_HOST=true EMAIL_FROM='DealPilot <no-reply@dealpilot.test>' AUTH_SECRET="$(openssl rand -base64 32)"
```

### 4. Start PostgreSQL and DealPilot

```bash
docker compose up -d db
```

```bash
npx prisma migrate deploy
```

```bash
npx next dev -H localhost -p 3000 > ../dev-server.log 2>&1 &
```

- Use `localhost`, not `127.0.0.1`. With `-H 127.0.0.1`, the Auth.js magic-link callback redirected to `localhost:3000/` and dropped the return path (demo run 1).
- In development, the magic link is printed to `../dev-server.log` instead of being emailed. The log contains live sign-in links, so keep it outside the repository.

### 5. Discover (or register) the Playwright MCP server

`.mcp.json` is committed, so the server is already registered for the project:

```bash
claude mcp get playwright
```

To register it from scratch instead, this is the exact command used:

```bash
claude mcp add --scope project playwright -- npx -y @playwright/mcp@0.0.86 --headless --isolated --output-dir .playwright-mcp
```

### 6. Approve the server (for interactive use)

Run `claude` in the repository root and accept the **playwright** server when Claude Code asks about `.mcp.json` servers, or run `/mcp` in the session and enable it. Then `/exit`. This persistent approval is what makes the server available in ordinary interactive sessions. It is optional for the headless commands below, which load the file explicitly.

### 7. Launch Claude Code with the documented MCP configuration

Interactive, after step 6:

```bash
claude
```

Headless, loading the committed file explicitly for one run (the mechanism used for the recorded demos):

```bash
claude -p "List the Playwright browser tools you have. Do not call any tools." --mcp-config .mcp.json --strict-mcp-config --output-format stream-json --verbose > ../mcp-check.jsonl
```

### 8. Verify MCP connectivity

After step 6, `claude mcp list` shows `playwright … ✔ Connected`. For the headless check, read the `system/init` event:

```bash
python3 -c "import json;e=next(json.loads(l) for l in open('../mcp-check.jsonl') if '\"subtype\":\"init\"' in l);print(e['mcp_servers']);print(sum(t.startswith('mcp__playwright__') for t in e['tools']),'playwright tools')"
```

Expected: `[{'name': 'playwright', 'status': 'connected', …}]` and `25 playwright tools`.

### 9. Run the demonstrated workflow

This is the same prompt file and flags as recorded run 2. The session may use only the Playwright MCP tools, plus Read on the dev log to fetch the magic link.

```bash
LOG="$(cd .. && pwd)/dev-server.log"; claude -p "$(sed -e "s|DEV_LOG_PATH|$LOG|g" -e "s|BASE_URL|http://localhost:3000|g" docs/hw5/tools/mcp-demo-prompt.md)" --mcp-config .mcp.json --strict-mcp-config --output-format stream-json --verbose --permission-mode default --allowedTools "mcp__playwright__*" "Read($LOG)" > ../demo.stream.jsonl
```

- The follow-up check of a reused link while signed out (run 3) uses `docs/hw5/tools/mcp-reuse-check-prompt.md` with the same command.
- The final report is the `result` event at the end of `../demo.stream.jsonl`.
- Playwright MCP saved the requested screenshots (`01-…png` to `12-…png`) in the repository root, and snapshots and console logs in `.playwright-mcp/` (gitignored). Move the screenshots out before any commit.

### 10. Clean up

```bash
docker compose exec -T db psql -U dealpilot -d dealpilot -c "DELETE FROM \"VerificationToken\" WHERE identifier='shopper@dealpilot.test';" -c "DELETE FROM \"User\" WHERE email='shopper@dealpilot.test';"
```

```bash
pkill -f "next dev -H localhost -p 3000"
```

```bash
docker compose stop db
```

- Deleting the user cascades to its sessions and accounts. The recorded cleanup left 0 users, sessions, accounts and tokens (`evidence/mcp/cleanup.txt`).
- To remove the demo database entirely, also run `docker compose down -v`.
- Delete `../dev-server.log`: it contains the used magic links.
