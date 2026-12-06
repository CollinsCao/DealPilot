You are running a short follow-up browser check of DealPilot's magic-link reuse handling, for a shopper who is signed out. The app is already running in development mode at BASE_URL against a local, demo-only database.

Rules:

- Drive the browser only with the Playwright MCP tools (`mcp__playwright__*`). Do not write or run any script.
- The only other tool you may use is Read, and only on the dev server log at DEV_LOG_PATH, to find the magic link.
- Use the synthetic address `shopper@dealpilot.test`. Never type any other email address or any password.
- The magic link is a live credential. Do not quote it, or any token, cookie or session value, in your text or in your final report. Refer to it only as "the magic link".
- Take a screenshot with `browser_take_screenshot` at each step marked [shot], using the filename given.
- If a step does not behave as described, do not work around it. Record what you saw and continue.

Steps:

1. Navigate to BASE_URL/sign-in, enter `shopper@dealpilot.test` and submit the email sign-in form. Verify "Check your email".
2. Read DEV_LOG_PATH and find the most recent line starting with `[auth] Magic link for shopper@dealpilot.test:`. Navigate to the URL on that line and verify that you are signed in (the header shows "Sign out").
3. Sign out with the header's "Sign out" control and verify the header shows "Sign in". [shot `r1-signed-out.png`]
4. Navigate to the same magic link again. Verify that it is rejected with an error for an expired or used link and a "Send a new link" control, and that you are still signed out. Note the resulting path and query. [shot `r2-reuse-rejected-signed-out.png`]
5. Navigate to BASE_URL/wishlist and verify it redirects to sign-in. Then close the browser with `browser_close`.

Final report: a table with one row per step: step number, tools used, what you observed (paths, visible text), and PASS or FAIL. Then list any unexpected behavior. Do not include the magic link or any token.
