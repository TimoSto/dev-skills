# app-dossier

An **app dossier** is what tests and agents need to know about an app: its environments, what a run must not
do, its pages and the workflows to test. It is a folder of markdown files that people and agents write
together, and that can be shared like any other folder, for example as a git repo.

This package is an npm package and a Claude Code plugin in one. So far it has the validator. The skill that
writes dossiers is still in
[screenreader-speech-capture](https://github.com/TimoSto/screenreader-speech-capture), and so is the
[description of the format](https://github.com/TimoSto/screenreader-speech-capture/blob/main/docs/usage/dossiers.md).

## Validate a folder

```bash
app-dossier validate <path> [--json]
```

It lists every problem and warning. A folder with warnings only is valid.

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
