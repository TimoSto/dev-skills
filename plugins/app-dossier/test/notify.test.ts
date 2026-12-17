import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { commandFor, notificationFor } from '../scripts/notify.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

const stop = (message: string) => ({
  hook_event_name: 'Stop',
  cwd: '/home/me/shop',
  last_assistant_message: message,
});
const bodyOf = (input: unknown) => notificationFor(input, {})?.body;

describe('notificationFor', () => {
  it('names the project folder, also of a Windows path', () => {
    expect(notificationFor(stop('Save?'), {})?.title).toBe('Claude needs you (shop)');
    expect(notificationFor({ ...stop('Save?'), cwd: 'C:\\work\\shop\\' }, {})?.title).toBe(
      'Claude needs you (shop)',
    );
    expect(notificationFor({ ...stop('Save?'), cwd: undefined }, {})?.title).toBe(
      'Claude needs you',
    );
  });

  it('shows the last question of a message, as plain text', () => {
    const message =
      'Is this old?\n\nI looked at the **page**.\n\n- What is the `pencil` for?\n  I guess: edit.\n\nTake your time.';
    expect(bodyOf(stop(message))).toBe('What is the pencil for?');
  });

  it('does not take a URL or code for a question', () => {
    const message = 'See https://shop.example/?page=2 for it.\n\n```\nreally?\n```';
    expect(bodyOf(stop(message))).toBeUndefined();
  });

  it('stays quiet when a turn ends without a question', () => {
    expect(bodyOf(stop('Done. The report is in report.md.'))).toBeUndefined();
    expect(bodyOf(stop(''))).toBeUndefined();
  });

  it('keeps the end of a long question', () => {
    const body = bodyOf(stop(`${'word '.repeat(100)}and may I save?`))!;
    expect([...body]).toHaveLength(200);
    expect(body).toMatch(/^….*and may I save\?$/);
  });

  it('shows the question of the question dialog', () => {
    const input = {
      hook_event_name: 'PermissionRequest',
      tool_name: 'AskUserQuestion',
      tool_input: { questions: [{ question: 'Test or production?' }, { question: 'Second?' }] },
    };
    expect(bodyOf(input)).toBe('Test or production?');
    expect(bodyOf({ ...input, tool_input: {} })).toBe('Claude has a question.');
  });

  it('names the tool that needs a permission', () => {
    const permission = (tool_name: string, tool_input: unknown) =>
      bodyOf({ hook_event_name: 'PermissionRequest', tool_name, tool_input });
    expect(permission('Bash', { command: 'x', description: 'Read the status' })).toBe(
      'Claude asks for permission to use Bash: Read the status',
    );
    expect(permission('mcp__playwright-vm__browser_type', { text: 'x' })).toBe(
      'Claude asks for permission to use browser_type',
    );
    expect([...permission('Bash', { description: '😀'.repeat(300) })!]).toHaveLength(200);
  });

  it.each(['APP_DOSSIER_NOTIFY', 'SR_SPEECH_NOTIFY'])('can be turned off with %s', (name) => {
    for (const value of ['off', 'OFF', '0', 'false', 'No ']) {
      expect(notificationFor(stop('May I?'), { [name]: value }), value).toBeUndefined();
    }
    for (const value of ['on', '1', '']) {
      expect(notificationFor(stop('May I?'), { [name]: value }), value).toBeDefined();
    }
  });

  it('ignores input it does not know, and control characters', () => {
    for (const input of [null, 'x', [], {}, { hook_event_name: 'SessionEnd' }]) {
      expect(notificationFor(input, {})).toBeUndefined();
    }
    expect(bodyOf(stop('May\u0000 I\u001b?'))).toBe('May I ?');
  });
});

describe('commandFor', () => {
  const title = 'Claude needs you';
  const body = `-x "a" 'b' $(id) \`id\` <b>&?`;

  it('escapes markup for notify-send and ends its options', () => {
    expect(commandFor('linux', { title, body })).toEqual({
      command: 'notify-send',
      args: ['-a', 'Claude Code', '--', title, `-x "a" 'b' $(id) \`id\` &lt;b&gt;&amp;?`],
    });
  });

  it('passes the text to osascript as arguments', () => {
    const { command, args } = commandFor('darwin', { title, body });
    expect(command).toBe('osascript');
    expect(args.slice(-2)).toEqual([title, body]);
    expect(args.slice(0, -2).join('\n')).not.toContain('$(id)');
  });

  it('passes the text to PowerShell in the environment', () => {
    const windows = commandFor('win32', { title, body });
    expect(windows.command).toBe('powershell.exe');
    expect(windows.env).toEqual({ APP_DOSSIER_NOTIFY_TITLE: title, APP_DOSSIER_NOTIFY_BODY: body });
    expect(windows.args).toEqual(commandFor('win32', { title: '', body: '' }).args);
    const script = Buffer.from(windows.args.at(-1)!, 'base64').toString('utf16le');
    for (const name of Object.keys(windows.env!)) expect(script).toContain(`$env:${name})`);
  });
});

describe('the script', () => {
  it.each(['not json', '', '{}', JSON.stringify(stop('May I?'))])(
    'prints nothing and exits 0 for %j',
    (input) => {
      // No PATH: the notification tool is missing, so the test shows none either.
      const run = spawnSync(process.execPath, [join(root, 'scripts/notify.mjs')], {
        input,
        encoding: 'utf8',
        env: { PATH: '' },
      });
      expect(run).toMatchObject({ status: 0, stdout: '', stderr: '' });
    },
  );
});
