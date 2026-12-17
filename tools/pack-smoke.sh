#!/usr/bin/env bash
# Packs app-dossier as it goes on npm and runs it in the two ways people get it: installed with npm,
# and unpacked as a Claude Code plugin, whose bin/ folder is on the PATH.
#
#   pnpm pack-smoke [<tarball>]   without a tarball, it packs one (which builds first)
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
plugin="$root/plugins/app-dossier"
dossier="$plugin/skills/dossier-author/assets/dossier"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

if [[ $# -gt 0 ]]; then
  cp "$1" "$work/app-dossier.tgz"
else
  (cd "$plugin" && pnpm pack --out "$work/app-dossier.tgz" >/dev/null)
fi
version=$(cd "$plugin" && node -p "require('./package.json').version")
cd "$work"

check() {
  local got
  got=$("$@" --version)
  [[ "$got" == "$version" ]] || { echo "$*: version $got, expected $version" >&2; exit 1; }
  "$@" validate "$dossier"
  [[ "$("$@" format)" == "$(cat "$plugin/references/dossier-format.md")" ]] ||
    { echo "$*: format doesn't print the description" >&2; exit 1; }
}

echo '{"private":true}' >package.json
npm install --no-audit --no-fund --silent ./app-dossier.tgz
check npx --no-install app-dossier

tar -xzf app-dossier.tgz
[[ -f package/.claude-plugin/plugin.json ]] || { echo 'no plugin.json in the package' >&2; exit 1; }
[[ -f package/skills/dossier-author/SKILL.md ]] || { echo 'no skill in the package' >&2; exit 1; }
for script in notify password-guard; do
  [[ -f package/scripts/$script.mjs ]] || { echo "no $script.mjs in the package" >&2; exit 1; }
done
[[ -f package/THIRD_PARTY_NOTICES.md ]] || { echo 'no third-party notices' >&2; exit 1; }
export PATH="$work/package/bin:$PATH"
check app-dossier
echo "app-dossier $version works from npm and as a plugin."
