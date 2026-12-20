import { access, readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parse } from 'yaml';

const root = fileURLToPath(new URL('..', import.meta.url));

const hook = (script: string, options: object) => ({
  type: 'command',
  command: 'node',
  args: [`\${CLAUDE_PLUGIN_ROOT}/scripts/${script}`],
  ...options,
});

it('every skill notifies when it waits', async () => {
  const notify = [{ hooks: [hook('notify.mjs', { async: true, timeout: 15 })] }];
  const skills = await readdir(join(root, 'skills'));
  expect(skills).toContain('dossier-author');
  for (const skill of skills) {
    const markdown = await readFile(join(root, 'skills', skill, 'SKILL.md'), 'utf8');
    const front = parse(markdown.split(/^---$/m)[1]!) as { name: string; hooks: unknown };
    expect(front.name).toBe(skill);
    expect(front.hooks, skill).toEqual({ Stop: notify, PermissionRequest: notify });
  }
  await access(join(root, 'scripts', 'notify.mjs'));
});

// Whatever is listed runs without a prompt, so a command that changes something must not be.
it('pre-approves only browser commands that look', async () => {
  const markdown = await readFile(join(root, 'skills', 'dossier-author', 'SKILL.md'), 'utf8');
  const front = parse(markdown.split(/^---$/m)[1]!) as { 'allowed-tools': string };
  const commands = [
    ...front['allowed-tools'].matchAll(/Bash\(npx --no-install playwright cli ([a-z-]+):\*\)/g),
  ].map(([, command]) => command);
  expect(commands).toEqual([
    'open',
    'goto',
    'snapshot',
    'find',
    'screenshot',
    'tab-list',
    'generate-locator',
  ]);
  expect(front['allowed-tools']).not.toContain('mcp__');
});
