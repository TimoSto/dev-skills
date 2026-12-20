import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EXIT, GUIDES, run } from './cli.js';

const library = fileURLToPath(new URL('../skills/dossier-author/assets/dossier', import.meta.url));

async function cli(...args: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const code = await run(args, {
    version: '1.2.3',
    format: () => Promise.resolve('# The format\n'),
    guide: (topic) => readFile(new URL(`../references/${topic}.md`, import.meta.url), 'utf8'),
    out: (text) => out.push(text),
    err: (text) => err.push(text),
  });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

describe('format', () => {
  it('prints the description of the format', async () => {
    expect(await cli('format')).toEqual({ code: EXIT.ok, out: '# The format', err: '' });
  });

  it('takes no path and has no JSON output', async () => {
    expect((await cli('format', 'x')).code).toBe(EXIT.usage);
    expect((await cli('format', '--json')).code).toBe(EXIT.usage);
  });
});

describe('guide', () => {
  it.each(GUIDES)('prints %s without links, which would lead nowhere', async (topic) => {
    const { code, out } = await cli('guide', topic);
    expect(code).toBe(EXIT.ok);
    expect(out).toMatch(/^# /);
    expect(out).not.toContain('](');
  });

  it('takes one known topic and has no JSON output', async () => {
    for (const args of [[], ['x'], ['browser', 'x'], ['browser', '--json']]) {
      expect((await cli('guide', ...args)).code).toBe(EXIT.usage);
    }
  });
});

describe('validate', () => {
  let root: string;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'dossier-'));
    await cp(library, root, { recursive: true });
  });
  afterEach(() => rm(root, { recursive: true, force: true }));

  it('accepts a valid folder', async () => {
    expect(await cli('validate', library)).toEqual({
      code: EXIT.ok,
      out: `${library} is valid: 1 app(s), 1 shared note(s)`,
      err: '',
    });
    const { out } = await cli('validate', library, '--json');
    expect(JSON.parse(out)).toEqual({
      status: 'valid',
      root: library,
      apps: 1,
      notes: 1,
      problems: [],
      warnings: [],
    });
  });

  it('lists the problems of an invalid folder', async () => {
    await writeFile(join(root, 'apps/library/app.md'), '# Library');
    const { code, out } = await cli('validate', root);
    expect(code).toBe(EXIT.invalid);
    expect(out).toContain('apps/library/app.md: missing required field `dossier`\n');
    expect(out).toContain(`problem(s) in ${root}`);
    expect(JSON.parse((await cli('validate', root, '--json')).out)).toMatchObject({
      status: 'invalid',
    });
  });

  it('prints warnings, and the folder stays valid', async () => {
    await writeFile(
      join(root, 'apps/library/workflows/pay.md'),
      '---\npage: loans\n---\n## Steps\n\n1. Activate "Pay now".',
    );
    const { code, out } = await cli('validate', root);
    expect(code).toBe(EXIT.ok);
    expect(out).toContain('warning: apps/library/workflows/pay.md: "Pay now" has no row');
    expect(out).toContain('1 warning(s)');
  });

  it('fails for a folder that is not there', async () => {
    const { code, out, err } = await cli('validate', join(root, 'nowhere'), '--json');
    expect(code).toBe(EXIT.usage);
    expect(JSON.parse(out)).toMatchObject({ error: { type: 'DossierReadError' } });
    expect(err).toContain("Can't read the dossier folder");
  });
});

describe('usage', () => {
  it.each([
    [[]],
    [['validate']],
    [['validate', 'a', 'b']],
    [['check', 'a']],
    [['validate', '--x']],
  ])('refuses %j', async (args) => {
    const { code, out } = await cli(...args, '--json');
    expect(code).toBe(EXIT.usage);
    expect(JSON.parse(out)).toMatchObject({ error: { type: 'UsageError' } });
  });

  it('prints the help and the version', async () => {
    expect(await cli('--help')).toMatchObject({ code: EXIT.ok, err: '' });
    expect(await cli('--version')).toEqual({ code: EXIT.ok, out: '1.2.3', err: '' });
  });
});
