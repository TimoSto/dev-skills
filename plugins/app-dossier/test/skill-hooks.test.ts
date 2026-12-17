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

it('every skill notifies when it waits, and never types into a password field', async () => {
  const notify = [{ hooks: [hook('notify.mjs', { async: true, timeout: 15 })] }];
  const guard = hook('password-guard.mjs', { timeout: 10 });
  const skills = await readdir(join(root, 'skills'));
  expect(skills).toContain('dossier-author');
  for (const skill of skills) {
    const markdown = await readFile(join(root, 'skills', skill, 'SKILL.md'), 'utf8');
    const front = parse(markdown.split(/^---$/m)[1]!) as { name: string; hooks: unknown };
    expect(front.name).toBe(skill);
    expect(front.hooks, skill).toEqual({
      Stop: notify,
      PermissionRequest: notify,
      PreToolUse: [{ matcher: 'mcp__.*__browser_(type|fill_form)', hooks: [guard] }],
    });
  }
  for (const script of ['notify.mjs', 'password-guard.mjs']) {
    await access(join(root, 'scripts', script));
  }
});
