# Using the Playwright CLI

The command line client that comes with Playwright. The skill that sent you here names the session and
says which commands run without a permission prompt, which ask and which it forbids: its rules win.

Write every command in this form, with the session option **last**, as the permission rules expect it:

```bash
npx --no-install playwright cli <command> [arguments] -s=<session>
```

Playwright's own output suggests `playwright-cli -s=<session> <command>`. Keep to the form above: the other one
asks for permission every time.

Below, only `<command> [arguments]` is shown.

## Before the first command

- `npx --no-install playwright --version`. If it fails, Playwright isn't installed here: offer
  `npm i -g playwright@<version>` and wait for a yes. A browser server needs the same major and minor version
  as its own, otherwise any current release will do.
- A project's own Playwright wins over the global one. If its version doesn't fit, run the commands from a
  folder outside the project.
- Run all commands from the same folder: a session is only found from the folder it was started in.
- Never run them from inside a dossier folder. They save snapshots and screenshots into `.playwright-cli/`
  there, and a snapshot holds what is in text fields.

## Attach to a browser server

For a browser on another machine, served by `playwright run-server`:

```bash
npx --no-install playwright cli attach --endpoint="ws://<host>:<port>/<path>?browser=chromium&launch-options=%7B%22headless%22%3Afalse%7D" -s=<session>
```

- Keep `launch-options` as written: it is `{"headless":false}`, and without it there is no window.
- `Playwright version mismatch` names both versions: install the server's.
- The browser resolves addresses on its own machine: its `localhost` is not yours.
- Detaching ends the browser and the sign-in with it. Stay attached until you are done.

## Commands

| Command | Does |
|---|---|
| `goto <url>` | opens an address |
| `snapshot` | prints the tree; `snapshot <ref>` for one part, `--depth=<n>` for less |
| `find "<text>"` | the parts of the tree that match |
| `screenshot` | saves a picture; read the file it names. `--full-page`, or `screenshot <ref>` for one region |
| `tab-list`, `tab-select <index>` | titles and addresses of the tabs; brings one to the front |
| `generate-locator <ref>` | a locator for an element, with its test id if it has one |
| `click <ref>`, `hover <ref>`, `press <key>` | input through the browser protocol, not a real mouse or keyboard |
| `fill <ref> '<text>'`, `select <ref> <value>`, `check <ref>`, `uncheck <ref>` | form input |
| `dialog-accept`, `dialog-dismiss` | answers the page's dialog |
| `eval '<function>'` | runs a function in the page and prints the result |
| `resize <width> <height>`, `reload`, `tab-close` | |

A `<ref>` such as `e5` comes from the latest snapshot. Commands that change the page save a snapshot to a
file and name it; read it, or run `snapshot`. There is no command that waits.

**Don't use** `run-code` or the cookie, storage and state commands: they reach past what the user can
see. Don't pass `--filename`: it writes wherever it says. Don't call the tools a page offers
(`webmcp-call`): they act without you seeing the steps.

## When you are done

`close` for a browser you opened, `detach` for one you attached to. Tell the user about `.playwright-cli/`.
