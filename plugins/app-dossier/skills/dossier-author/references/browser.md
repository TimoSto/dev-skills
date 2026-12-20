# Using the browser

You drive the browser with the Playwright CLI. Read [using the Playwright CLI](../../../references/browser.md)
first: the command form, installing it, attaching and every command. Here is what this skill adds.

The session is `dossier`: `npx --no-install playwright cli <command> [arguments] -s=dossier`.

## Open or attach

**A browser on this machine:** `open <url> --headed`. Without `--headed` there is no window, and the user can't
sign in. If the browser is missing, offer `npx --no-install playwright install chromium`.

**A browser server**, for a browser on another machine: `attach`. Ask before you attach: someone may be using
it. The screen reader bridge serves one at `ws://<host>:<port>/playwright`, and its version is
`playwright.version` in `http://<host>:<port>/api/v1/status`.

## What runs without a prompt

Only the looking commands: `goto`, `snapshot`, `find`, `screenshot`, `tab-list` and `generate-locator`.

The others are not pre-approved. A permission prompt may not appear, and it doesn't replace the user's yes:
the rules on [changing nothing](../SKILL.md#ground-rules) apply to them.

**Don't use** `eval` either: it reaches past what the user can see.
