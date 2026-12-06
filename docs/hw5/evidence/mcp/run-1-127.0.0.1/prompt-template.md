You are running a browser demonstration of DealPilot's sign-in and route guards. The app is already running in development mode at http://127.0.0.1:3000 against a local, demo-only database.

Rules:

- Drive the browser only with the Playwright MCP tools (`mcp__playwright__*`). Do not write or run any script.
- The only other tool you may use is Read, and only on the dev server log at DEV_LOG_PATH, to find the magic link.
- Use the synthetic address `shopper@dealpilot.test`. Never type any other email address or any password.
- The magic link is a live credential. Do not quote it, or any token, cookie or session value, in your text or in your final report. Refer to it only as "the magic link".
- Take a screenshot with `browser_take_screenshot` at each step marked [shot], using the filename given. Use `browser_snapshot` whenever you need to read the page.
- If a step does not behave as described, do not work around it. Record what you saw and continue with the next step if you can.

Steps:

1. Open http://127.0.0.1:3000/. [shot `01-home-signed-out.png`]
2. Verify the signed-out state: the header shows a "Sign in" button and no "Sign out" control.
3. Navigate to http://127.0.0.1:3000/wishlist.
4. Verify that you were redirected to the sign-in page, and note the path and the `callbackUrl` query value of the resulting URL. [shot `04-wishlist-redirect-sign-in.png`]
5. Enter `shopper@dealpilot.test` in the email field and submit the email sign-in form.
6. Verify the confirmation ("Check your email" or equivalent). [shot `06-check-your-email.png`]
7. Read DEV_LOG_PATH and find the most recent line starting with `[auth] Magic link for shopper@dealpilot.test:`. Navigate to the URL on that line.
8. Verify authenticated access: note where you landed, then navigate to http://127.0.0.1:3000/wishlist and verify that it loads without a redirect and the header shows "Sign out". [shot `08-wishlist-signed-in.png`]
9. Navigate to the same magic link again. Verify that it is rejected (an error such as an expired or used link, or "Send a new link"), and note the resulting path and query. [shot `09-magic-link-reuse-rejected.png`]
10. Navigate to http://127.0.0.1:3000/admin. Verify that the signed-in shopper gets the 403 page ("You don't have access to this page" or equivalent) and is not shown admin content. [shot `10-admin-403-shopper.png`]
11. Sign out with the header's "Sign out" control.
12. Verify the final signed-out state: the header shows "Sign in", and navigating to http://127.0.0.1:3000/wishlist redirects to sign-in again. [shot `12-signed-out-wishlist-redirect.png`] Then close the browser with `browser_close`.

Final report: a table with one row per step: step number, what you did (tool names), what you observed (paths, visible text), and PASS or FAIL against the expectation above. Then list any unexpected behavior. Do not include the magic link or any token.
