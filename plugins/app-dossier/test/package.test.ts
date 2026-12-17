import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

const json = async (path: string) =>
  JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8')) as Record<
    string,
    unknown
  >;

// Claude Code checks the version in plugin.json for plugins that depend on this one.
it('has the same name and version as npm package and as plugin', async () => {
  const { name, version } = await json('package.json');
  expect(await json('.claude-plugin/plugin.json')).toMatchObject({ name, version });
});
