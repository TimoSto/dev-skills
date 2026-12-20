# Using the browser

You drive the browser with the command line client that comes with Playwright. Write every command in this
form, with the session option **last**, so that the looking commands run without a permission prompt:

```bash
npx --no-install playwright cli <command> [arguments] -s=dossier
```

Playwright's own output suggests `playwright-cli -s=<session> <command>`. Keep to the form above: the other one
asks for permission every time.

Below, only `<command> [arguments]` is shown.

## Before the first command

- `npx --no-install playwright --version`. If it fails, Playwright isn't installed here: offer
  `npm i -g playwright@<version>` and wait for a yes. A browser server needs the same major and minor version
  as its own (below), otherwise any current release will do.
- Run all commands from the same folder: a session is only found from the folder it was started in.
- Never run them from inside the dossier folder. They save snapshots and screenshots into `.playwright-cli/`
  there, and a snapshot holds what is in text fields.

## Open or attach

**A browser on this machine:** `open <url> --headed`. Without `--headed` there is no window, and the user can't
sign in. If the browser is missing, offer `npx --no-install playwright install chromium`.

**A browser server** (`playwright run-server`), for a browser on another machine. Ask before you attach:
someone may be using it.

```bash
npx --no-install playwright cli attach --endpoint="ws://<host>:<port>/<path>?browser=chromium&launch-options=%7B%22headless%22%3Afalse%7D" -s=dossier
```

- The screen reader bridge serves it at `ws://<host>:<port>/playwright`, and its version is
  `playwright.version` in `http://<host>:<port>/api/v1/status`.
- Keep `launch-options` as written: it is `{"headless":false}`, and without it there is no window.
- `Playwright version mismatch` names both versions: install the server's.
- The browser resolves addresses on its own machine: its `localhost` is not yours.
- Detaching ends the browser and the sign-in with it. Stay attached until you are done.

## Commands

Looking, without a prompt:

| Command | Does |
|---|---|
| `goto <url>` | opens an address |
| `snapshot` | prints the tree; `snapshot <ref>` for one part, `--depth=<n>` for less |
| `find "<text>"` | the parts of the tree that match |
| `screenshot --full-page` | saves a picture; read the file it names. `screenshot <ref>` for one region |
| `tab-list` | titles and addresses of the tabs |
| `generate-locator <ref>` | a locator for an element, with its test id if it has one |

Don't pass `--filename`: the default folder is enough. Commands that change the page save a snapshot to a
file and name it; read it, or run `snapshot`.

These are not pre-approved. A permission prompt may not appear, and it doesn't replace the user's yes: the rules
on [changing nothing](../SKILL.md#ground-rules) apply to them.
`click <ref>`, `hover <ref>`, `fill <ref> "<text>"`, `select <ref> <value>`, `check <ref>`, `press <key>`,
`resize <width> <height>`, `reload`, `tab-select <index>`, `dialog-accept`, `dialog-dismiss`.

A `<ref>` such as `e5` comes from the latest snapshot. There is no command that waits: take a new snapshot.

**Don't use** `eval`, `run-code` or the cookie, storage and state commands: they reach past what the user can
see. Don't call the tools a page offers (`webmcp-call`): they act without you seeing the steps.

## When you are done

`close` for a browser you opened, `detach` for one you attached to. Tell the user about `.playwright-cli/`.
