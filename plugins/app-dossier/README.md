# app-dossier

An **app dossier** is what tests and agents need to know about an app: its environments, what a run must not
do, its pages and the workflows to test. It is a folder of markdown files that people and agents write
together, and that can be shared like any other folder, for example as a git repo.

This package is an npm package and a Claude Code plugin in one:

- the skill [`dossier-author`](#write-a-dossier) writes a dossier with you;
- the command `app-dossier` [checks](#validate-a-folder) one and prints the
  [format](references/dossier-format.md) (`app-dossier format`).

[`skills/dossier-author/assets/dossier`](skills/dossier-author/assets/dossier) is a small example.

## The dossier folder

The dossiers of all apps live in one folder, with the notes they share:

```
shared/<note>.md                  used by several apps: a component, the sign-in, the layout
apps/<app>/app.md                 environments, restrictions, the notes the app uses
apps/<app>/pages/<page>.md        a page of the app
apps/<app>/workflows/<name>.md    a workflow to test
apps/<app>/questions.md           what is still open
apps/<app>/labels/<lang>.md       the texts of one more UI language
```

How people share it is up to them. A git repo is the best choice for a team: it has history and review, and CI
can validate every change. A synced folder shows everyone's edits at once, without review.

**What never goes into it:** passwords and other secrets, base URLs (they differ between people), permissions
(a dossier can restrict a run, never loosen it) and test reports (they can hold personal data). The validator
refuses front matter fields named after the first three, and a `runs/` folder. It can't find a secret in the
prose: review what you merge.

## Write a dossier

```
/app-dossier:dossier-author
```

It opens the page through a [Playwright MCP](https://github.com/microsoft/playwright-mcp) server, looks at it
and asks you one question at a time: what the page is for, what people do there, what nobody must miss and what
a test must never do. Then it writes the files and validates them. It can also add a UI language, extend a
dossier after the page changed, and divide a platform into its apps.

- It changes nothing on the page without your yes, and you sign in yourself. A hook stops it from typing into a
  field that names a password.
- It keeps the folder's path and the addresses on your machine, in `app-dossier/settings.md` in your state folder
  (`~/.local/state`, on Windows `%LOCALAPPDATA%`).
- Once it is used, a desktop notification appears each time Claude waits for you, until the session ends. Set
  `APP_DOSSIER_NOTIFY=off` to turn that off.

## Validate a folder

```bash
app-dossier validate <path> [--json]
```

It lists every problem and warning. A folder with warnings only is valid.

It checks the required fields and their values, that there are no unknown fields (a typo in `destructive` would
silently drop a restriction), that `uses`, `notes`, `page` and `apps` name something that exists, that the apps of a
workflow have an environment name in common, and that the folders hold only what the layout names. Symbolic links
are refused. For glossaries it checks the table, `## Switching`, and that every `destructive` action has a
translation. It warns about a quoted text in a workflow's steps without a row in any glossary, and about a row
whose text no file uses any more. It doesn't check links in the prose.

| Exit code | Meaning                                     |
| --------- | ------------------------------------------- |
| `0`       | valid                                       |
| `1`       | invalid                                     |
| `3`       | wrong usage, or a folder that can't be read |
| `4`       | a bug in the validator                      |

With `--json` it prints `{ status, root, apps, notes, problems, warnings }`, where `status` is `valid` or
`invalid` and each problem and warning is `{ file, message }`. With exit code `3` or `4` it prints
`{ error: { type, message } }`.

## In Claude Code

While the plugin is enabled, the Bash tool has `app-dossier` on its `PATH`, also for the skills of other
plugins. A plugin whose skills need it declares it in its `plugin.json`:

```json
{ "dependencies": ["app-dossier"] }
```

claude.ai and Cowork don't install plugins that bring a command.

## Development

Everything is bundled into `dist/cli.mjs`, because a plugin is installed without its npm dependencies.
The version in `package.json` and `.claude-plugin/plugin.json` is set when it is
[published](https://github.com/TimoSto/dev-skills/blob/main/docs/releases.md).
