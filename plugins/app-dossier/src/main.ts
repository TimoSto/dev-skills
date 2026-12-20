import { readFile } from 'node:fs/promises';
import pkg from '../package.json' with { type: 'json' };
import { run } from './cli.js';

process.exitCode = await run(process.argv.slice(2), {
  version: pkg.version,
  // Seen from dist/cli.mjs.
  format: () => readFile(new URL('../references/dossier-format.md', import.meta.url), 'utf8'),
  guide: (topic) => readFile(new URL(`../references/${topic}.md`, import.meta.url), 'utf8'),
  out: (text) => process.stdout.write(`${text}\n`),
  err: (text) => process.stderr.write(`${text}\n`),
});
