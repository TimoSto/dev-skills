# app-dossier

An **app dossier** is what tests and agents need to know about an app: its environments, what a run must not
do, its pages and the workflows to test. It is a folder of markdown files that people and agents write
together, and that can be shared like any other folder, for example as a git repo.

This package is an npm package and a Claude Code plugin in one:

- the skill [`dossier-author`](#write-a-dossier) writes a dossier with you;
- the command `app-dossier` [checks](#validate-a-folder) one and prints the
  [format](references/dossier-format.md) (`app-dossier format`).

`app-dossier guide browser` and `app-dossier guide signing-in` print what other skills share with
`dossier-author`: how to use the Playwright CLI and how the user signs in.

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

It opens the page with the [Playwright CLI](https://playwright.dev/docs/getting-started-cli), looks at it
and asks you one question at a time: what the page is for, what people do there, what nobody must miss and what
a test must never do. Then it writes the files and validates them. It can also add a UI language, extend a
dossier after the page changed, and divide a platform into its apps.

- It changes nothing on the page without your yes, and you sign in yourself. These are rules the skill follows,
  no tool enforces them: use it on test systems, and don't give it passwords.
- It needs `playwright` in your project or installed globally (`npm i -g playwright`), and its Chromium
  (`npx playwright install chromium`). It can also attach to a `playwright run-server` on another machine, with
  the same major and minor version.
- Looking runs without a permission prompt. Clicking and typing ask in Claude Code's default permission mode; in
  auto mode its automated check decides, usually without asking you. A command that is allowed is allowed with its
  options: `--filename` can write a file anywhere.
- It keeps the folder's path and the addresses on your machine, in `app-dossier/settings.md` in your state folder
  (`~/.local/state`, on Windows `%LOCALAPPDATA%`).
- Once it is used, a desktop notification appears each time Claude waits for you, until the session ends. Set
  `APP_DOSSIER_NOTIFY=off` to turn that off.

## Write tests from a dossier

Every kind of test uses the same workflows: automated, [by hand](#test-by-hand), with the keyboard or with a
screen reader. A step may carry a `(route: …)`, a note on how a screen reader user gets there. Other tests ignore it, and
pass criteria that start with "Keyboard and screen reader:".

A dossier is plain markdown, so Claude Code or Playwright's test agents can read it without a skill. Both
need a [Playwright Test](https://playwright.dev/docs/intro) project that runs (`npx playwright test --list`),
with the app's address as `baseURL`. Validate the folder first.

**What no tool enforces here:** `destructive`, `read-only` and the environment's kind are only text to these
agents. Run them against a test system with test data. Never give them a password: let the project sign in
with a [`storageState`](https://playwright.dev/docs/auth) you create yourself.

### Claude Code

It needs a browser tool, such as [Playwright MCP](https://github.com/microsoft/playwright-mcp). In the test
project, with your paths in place of the `<…>`:

```
Run `app-dossier format` first: it explains the files. Then write Playwright tests for the workflows of the app
dossier in <folder>/apps/<app>, with the shared notes it uses, and run them. Skip workflows with `draft: true`,
routes and the pass criteria for keyboard and screen reader. Set up and reset the data as each workflow says.
Where the dossier leaves something open, ask me instead of guessing. <base URL> is a test system. Never trigger an action the dossier lists as destructive
without asking me. Take the expected results from the dossier, not from what the page does or from its source.
Where they differ, keep the test failing and report it as a defect.
```

To keep the suite green while a defect is open, ask for `test.fail` on it, with the reason.

### Playwright's test agents

Set up [the agents](https://playwright.dev/docs/test-agents) in the test project, and again after updating
Playwright:

```bash
npx playwright init-agents --loop=claude
```

Then, in Claude Code:

```
Run `app-dossier format` first and pass on to the agents what they need from it. Then use the
playwright-test-planner agent to make a test plan from the workflows of the app dossier in
<folder>/apps/<app>, with the shared notes it uses. Skip workflows with `draft: true`, routes and the pass
criteria for keyboard and screen reader. The plan says how each workflow's data is set up and reset, and lists
what the dossier leaves open. Each workflow step's outcome and each rule of a page file
must be in the plan. <base URL> is a test system. Never trigger an action the dossier lists as destructive.
Then use the playwright-test-generator agent to write the tests.
```

Read the plan in `specs/` before you rely on the tests: what is missing there is not tested.

**Be careful with the healer** (`playwright-test-healer`). Its goal is a passing run: it changes expected
values and skips tests with `test.fixme`. Where a test fails because the app differs from the dossier, that
hides the defect. Use it only for broken locators and timing, and check what it changed.

#### Why `dossier-author` doesn't use them

The agents can turn a finished dossier into tests, but they don't fit the work of writing one. A dossier says what
the app **should** do, and the agents start from what it does today:

- **The planner explores on its own** and works from the accessibility tree, taking screenshots only if it must.
  `dossier-author` starts from a screenshot and asks you. The tree can hold the very defect a later test should find,
  and what nobody must miss is in your head, not on the page.
- **The healer works towards a passing run** and is told not to ask questions. With a dossier, a difference
  between the app and the expectation is a defect to report.
- **They need a test project** and an MCP server of their own. You can write a dossier before any test exists.

This describes the agents of Playwright 1.66. They are generated from the installed version, so a newer one may differ.

### Test by hand

A workflow is a test case as it stands:

1. Read `app.md` for what you must not trigger, then the workflow's **Needs** and **Set up**.
2. Do each step. The sentences after the action are the expected result; the source says who to ask if you
   doubt it.
3. Check the pass criteria, then do the **Reset**.

A difference is a defect or an outdated dossier: ask before you change the file. To explore freely, start from a
page file: its controls, changes and "known and accepted" say what to try and what not to report.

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
