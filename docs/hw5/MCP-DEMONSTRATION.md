# Playwright MCP demonstration: sign-in and route guards

Three headless Claude Code sessions drove a real Chrome browser through the Playwright MCP server against the local DealPilot app. Each session's `system/init` event shows `playwright` as `connected` with 25 `mcp__playwright__*` tools. Every browser action in the tables below is a logged MCP tool call; no Playwright script, desktop browser tool or shell command drove the browser. The only non-MCP calls were one `Read` of the dev server log per session, to get the magic link, and Claude Code's own `ToolSearch` loading the MCP tool schemas.

Setup and commands: [`MCP-SETUP.md`](MCP-SETUP.md). Evidence: [`evidence/mcp/`](evidence/mcp/).

**How the server was loaded.** The server was registered with `claude mcp add --scope project` (`@playwright/mcp@0.0.86`), but its persistent project approval is still pending. With the author's authorization, each session loaded the committed `.mcp.json` explicitly with the documented `--mcp-config .mcp.json --strict-mcp-config` flags. No approval record was modified. This is per-run loading, not project approval (`MCP-SETUP.md`, "Approval status and security model").

| Run | Base URL                | MCP tool calls | Denials | Result                                                                           | Folder                                 |
| --- | ----------------------- | -------------- | ------- | -------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | `http://127.0.0.1:3000` | 29             | 0       | 11 of 12 steps passed. Step 7 failed: the link landed on the wrong host and page | `evidence/mcp/run-1-127.0.0.1/`        |
| 2   | `http://localhost:3000` | 26             | 0       | 11 of 12 steps passed. Step 9: reuse rejected, but "You're signed in" shown      | `evidence/mcp/run-2-localhost/`        |
| 3   | `http://localhost:3000` | 18             | 0       | 5 of 5 passed (reuse while signed out)                                           | `evidence/mcp/run-3-reuse-signed-out/` |

**73 MCP tool calls in total.** No single run passed all 12 steps as scripted. Together the three runs cover all 12 steps:

- Every step passed in at least one run, except step 9's on-page error for a user who is still signed in.
- The server-side rejection of a reused link was confirmed in all three runs.
- The error page for a reused link was shown when signed out (runs 1 and 3).

Synthetic account: `shopper@dealpilot.test`, on a demo-only local database. The demo user and its sessions were deleted afterward. All runs are kept, including the failing steps. No application code was changed to make a step pass.

## The 12-step workflow (run 2, `localhost`)

| #   | Step                         | MCP tools                                                                          | Observed                                                                                                                                                                      | Result                                                                                                        |
| --- | ---------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | Open the app                 | `browser_navigate`, `browser_take_screenshot`                                      | Home page "Find the best deal, not just the cheapest one."                                                                                                                    | PASS ([01](evidence/mcp/run-2-localhost/screenshots/01-home-signed-out.png))                                  |
| 2   | Signed-out state             | `browser_snapshot`                                                                 | Header shows "Sign in", no "Sign out"                                                                                                                                         | PASS                                                                                                          |
| 3   | Go to `/wishlist`            | `browser_navigate`                                                                 | Redirected                                                                                                                                                                    | PASS                                                                                                          |
| 4   | Redirect to sign-in          | `browser_snapshot`, `browser_take_screenshot`                                      | `/sign-in?callbackUrl=%2Fwishlist`, "Sign in to continue. You'll return to where you were right after."                                                                       | PASS ([04](evidence/mcp/run-2-localhost/screenshots/04-wishlist-redirect-sign-in.png))                        |
| 5   | Submit synthetic email       | `browser_type`, `browser_click`                                                    | `/sign-in?sent=1&callbackUrl=%2Fwishlist`                                                                                                                                     | PASS                                                                                                          |
| 6   | Confirmation                 | `browser_snapshot`, `browser_take_screenshot`                                      | "Check your email … It works once and expires in 24 hours."                                                                                                                   | PASS ([06](evidence/mcp/run-2-localhost/screenshots/06-check-your-email.png))                                 |
| 7   | Complete the dev magic link  | `Read` (dev log), `browser_navigate`                                               | Opened the one matching log line                                                                                                                                              | PASS                                                                                                          |
| 8   | Authenticated access         | `browser_navigate`, `browser_snapshot`, `browser_take_screenshot`                  | Landed on `/wishlist`; header "Sign out"; "Signed in as shopper@dealpilot.test"                                                                                               | PASS ([08](evidence/mcp/run-2-localhost/screenshots/08-wishlist-signed-in.png))                               |
| 9   | Reused magic link rejected   | `browser_navigate`, `browser_snapshot`, `browser_take_screenshot`                  | Server rejected the token (`/sign-in?error=Verification`, Auth.js `Verification` error in the server log), but the page showed "You're signed in", not the expired-link error | FAIL as scripted ([09](evidence/mcp/run-2-localhost/screenshots/09-magic-link-reuse-rejected.png)); see below |
| 10  | Shopper gets 403 on `/admin` | `browser_navigate`, `browser_snapshot`, `browser_take_screenshot`                  | "403 You don't have access to this page", no admin content                                                                                                                    | PASS ([10](evidence/mcp/run-2-localhost/screenshots/10-admin-403-shopper.png))                                |
| 11  | Sign out                     | `browser_click`                                                                    | Back on `/`, header "Sign in"                                                                                                                                                 | PASS                                                                                                          |
| 12  | Final signed-out state       | `browser_snapshot`, `browser_navigate`, `browser_take_screenshot`, `browser_close` | `/wishlist` redirects to `/sign-in?callbackUrl=%2Fwishlist`                                                                                                                   | PASS ([12](evidence/mcp/run-2-localhost/screenshots/12-signed-out-wishlist-redirect.png))                     |

Example call and result from the run-2 stream (line 49 and 50 of `demo.stream.sanitized.jsonl`):

```json
{
  "name": "mcp__playwright__browser_navigate",
  "input": { "url": "http://localhost:3000/admin" }
}
```

```text
### Ran Playwright code
await page.goto('http://localhost:3000/admin');
### Page
- Page URL: http://localhost:3000/admin
- Page Title: DealPilot
```

## Findings

**1. Run 1: the server was bound to `127.0.0.1`, so the callback went to the wrong host (environment, not app code).** The magic link pointed at `127.0.0.1`, but Auth.js redirected the callback to `http://localhost:3000/`. Two things went wrong:

- **Lost return path:** the `/wishlist` callback was dropped. Auth.js's default redirect check only allows URLs on the base URL it computes, and it computed `localhost`.
- **Signed-in state looked missing:** the session cookie belonged to `127.0.0.1`, so the `localhost` page showed "Sign in". Going back to `127.0.0.1/wishlist` showed the user was signed in (run 1, step 8).

Run 2 used `localhost`, the dev URL documented in `CLAUDE.md`, and the link returned to `/wishlist` as PRD US-8 requires. This is recorded in `MCP-SETUP.md`. No app code was changed.

**2. Run 2: a reused link while still signed in shows "You're signed in".** The token was rejected on the server, so it could not create a second session. But the page shows the signed-in view, because `resolveSignInView` (`src/app/sign-in/sign-in-view.ts:38`) checks the session before the error code. That order is the team's existing, tested design. Whether PRD US-8 ("An expired or used link shows an error with 'Send a new link'") should also apply to a signed-in user is a product question, recorded in `KNOWN-LIMITATIONS.md`. It was not changed here, because changing it is outside HW5's scope.

**3. Run 3: a reused link while signed out shows the expected error.** The session signed in with a new link, signed out, then reopened the same link. Result: `/sign-in?error=Verification`, "This link no longer works", "Sign-in links work once and expire after 24 hours.", a "Send a new link" button, and the header still showed "Sign in" ([r2](evidence/mcp/run-3-reuse-signed-out/screenshots/r2-reuse-rejected-signed-out.png)). Run 1 had shown the same error page by accident, on the `localhost` host where it had no session.

So the security behavior holds in every run: a magic link works once, a shopper can't open `/admin`, and signing out removes access to `/wishlist`.

## What MCP added

Without MCP, the earlier tasks could only test pure functions. Here, a Claude session checked the full sign-in flow in a real browser: the proxy redirect, the server action, the Auth.js email callback, database sessions, the 403 boundary and sign-out. It reported what it saw on each page (URL, accessibility snapshot, screenshot), so the two host and UI problems above were found from evidence, not guessed.

## Evidence and redaction

- `evidence/mcp/run-*/demo.stream.sanitized.jsonl`: full stream-json output of each session. `demo.rendered.md`: the same, rendered as Markdown. `demo.meta.txt`: times, CLI version, flags. `prompt-template.md`: the exact prompt with placeholders. `screenshots/`: the PNGs the MCP server produced, unchanged.
- **Redactions** (`docs/hw5/tools/sanitize.py`): magic-link `token=` values replaced with `<MAGIC-LINK-TOKEN>`, Auth.js cookie values with `<COOKIE>`, home paths with `<HOME>`, `rate_limit_event` lines dropped. A scan for the three real token values finds none in `docs/hw5`. All three tokens were used and their rows deleted, and the dev server's `AUTH_SECRET` existed only in memory.
- **Not committed:** the dev server logs (they contain the raw links), the `.playwright-mcp/` snapshot and console files, and `claude mcp list`'s full output (it names the user's other connectors; only the playwright line is committed). The originals are kept outside the repository.
