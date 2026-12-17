# dev-skills

Skills to increase your development and testing productivity with Claude Code.

| Plugin                               | What it does                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| [`app-dossier`](plugins/app-dossier) | App dossiers: what tests and agents need to know about an app, as plain files. With a skill that writes them and a validator. |

## Installing

In Claude Code:

```
/plugin marketplace add TimoSto/dev-skills
/plugin install app-dossier@dev-skills
```

The plugins are installed from npm, so `npm` must be on your `PATH`.

## Development

A pnpm monorepo, Node >= 22.12. Dependencies are pinned to exact versions.

```bash
pnpm install
pnpm test
pnpm lint && pnpm format:check && pnpm typecheck
pnpm build
pnpm pack-smoke   # packs app-dossier and runs it as npm package and as plugin
```

PR titles decide the versions, and publishing is manual: [Releases](docs/releases.md).

Try a plugin without installing it (build it first):

```bash
claude --plugin-dir plugins/app-dossier
```
