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

**Don't use** `eval` either: it reaches past what the user can see. The only exception is the command below.

## Reading a title

The browser draws the tooltip of a `title` attribute itself, so no screenshot shows it. For a control without
visible text, read it with exactly this command, changing only the `<ref>`:

```bash
npx --no-install playwright cli eval 'el => el.closest("[title]")?.getAttribute("title")' <ref> -s=dossier
```

- It also finds a `title` on an element around the control, whose tooltip shows there too.
- Run it before you hover: some pages remove the `title` while they show a tooltip of their own.
- It asks for permission. If the user says no, or there is no `title`, ask what the control is called.
- Don't change the function to read anything else, such as `aria-label`, `alt`, other attributes or the page's
  code. Those are not visible, and a wrong name in them is what a later test should find.
