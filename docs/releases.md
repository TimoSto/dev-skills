# Releases

`app-dossier` is released on npm. The setup is the one of
[screenreader-speech-capture](https://github.com/TimoSto/screenreader-speech-capture/blob/main/docs/implementation/development.md#releases);
`tools/release` is a copy of its release tool.

## PR titles decide the version

PRs are squash-merged, so the PR title becomes the commit title on `main`. It must be a
[Conventional Commit](https://www.conventionalcommits.org/) title: `type(scope)[!]: description`.

| Title                                                        | Effect                                               |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `feat(app-dossier): …`                                       | minor                                                |
| `fix(app-dossier): …`, `perf(app-dossier): …`                | patch                                                |
| `<any type>(app-dossier)!: …`                                | major, also from 0.x: the first `!` releases `1.0.0` |
| `refactor`, `docs`, `test`, `chore`, `ci`, `build`, `revert` | no release                                           |

- The scopes `release` and `deps` are allowed and release nothing.
- **A change to a skill is a `fix` or a `feat`, not `docs`.** Its text is the product, and users get it only
  with a release. The title check warns about it.
- The check fails if the title names a package that didn't change, and if a releasing title names none.

The versions live only in git tags (`app-dossier@0.1.0`). `package.json` (npm) and
`.claude-plugin/plugin.json` (Claude Code) both say `0.0.0-dev`; publishing writes the version into both.
The `Determine versions` jobs show what a PR or a branch would release.

## Publishing

1. **Stage:** Actions → **Publish** → Run workflow, and pick the branch. It runs CI, tries the packed
   package and stages it on npm. Nothing is installable yet.
   - From `main`: the next stable version, with a git tag and a draft GitHub release.
   - From another branch: a preview like `0.2.0-feat-x.42` if the plugin changed, under the npm tag
     `preview-feat-x`.
2. **Approve:** with 2FA on npmjs.com (package → Staged Packages), or with `npm stage list app-dossier` and
   `npm stage approve <stage-id>`.
3. **Finalize**, for a stable version: Actions → **Finalize releases** publishes the draft GitHub release.

To drop a staged stable version, reject it (`npm stage reject <stage-id>`) and delete its draft and tag
(`gh release delete <tag> --cleanup-tag`), so that the next run uses the version again.

npm never accepts a version again once it was published, even after it was removed. List such a version as
`unusableVersions` in `tools/release/release.config.json`.

Try it locally (it needs the tags):

```bash
pnpm release:determine-version
PR_TITLE='feat(app-dossier): …' pnpm release:determine-version
PR_TITLE='feat(app-dossier): …' pnpm release:check-title
pnpm pack-smoke
```

## Setting up a new package

Once per package, by the maintainer, with npm 11.15 or later.

1. **Tag** the commit the first release notes start after. `Determine versions` fails without a tag.

   ```bash
   git tag app-dossier@0.0.0 <commit>
   git push origin app-dossier@0.0.0
   ```

2. **Create the package on npm**, which a trusted publisher needs, by staging any version by hand:

   ```bash
   cd plugins/app-dossier
   npm stage publish --access public --tag bootstrap
   ```

   Leave it staged until the first release is approved, then reject it. Rejecting a package's only staged
   version removes the package again.

3. **Let the workflow stage it**, and nothing else. npm expects the first publish through it within 2 days:

   ```bash
   npm trust github app-dossier --repo TimoSto/dev-skills --file publish.yml --allow-stage-publish
   ```

4. **Add it to `.claude-plugin/marketplace.json`** only when its first version is live on npm. Before that,
   Claude Code installs npm's empty placeholder (`0.0.0-stage`) and reports success.
