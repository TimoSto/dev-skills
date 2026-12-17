import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseVersion } from './version.js';

/** npm reads the version from `package.json`, Claude Code from `plugin.json`. */
const MANIFESTS = ['package.json', '.claude-plugin/plugin.json'];

/** Writes `version` into both manifests of the plugin in `dir`. */
export function setVersion(dir: string, version: string): void {
  if (!parseVersion(version)) throw new Error(`"${version}" is not a version to release.`);
  const manifests = MANIFESTS.map((file) => {
    const path = join(dir, file);
    const manifest = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
    if (manifest.version === undefined) throw new Error(`${path} has no version.`);
    return { path, manifest };
  });
  for (const { path, manifest } of manifests) {
    writeFileSync(path, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
  }
}
