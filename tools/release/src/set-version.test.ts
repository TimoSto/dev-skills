import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setVersion } from './set-version.js';

describe('setVersion', () => {
  let dir: string;
  const files = ['package.json', '.claude-plugin/plugin.json'];
  const read = () => files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as unknown);

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'set-version-'));
    mkdirSync(join(dir, '.claude-plugin'));
    for (const f of files) writeFileSync(join(dir, f), '{"name":"x","version":"0.0.0-dev"}');
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('writes the version npm reads and the one Claude Code reads', () => {
    setVersion(dir, '0.2.0-feat-x.7');
    expect(read()).toEqual(files.map(() => ({ name: 'x', version: '0.2.0-feat-x.7' })));
  });

  it('changes nothing when a manifest or the version is wrong', () => {
    expect(() => {
      setVersion(dir, 'latest');
    }).toThrow(/not a version/);
    writeFileSync(join(dir, files[1]!), '{"name":"x"}');
    expect(() => {
      setVersion(dir, '1.0.0');
    }).toThrow(/has no version/);
    expect(read()[0]).toMatchObject({ version: '0.0.0-dev' });
  });
});
