import pkg from '../package.json' with { type: 'json' };
import { run } from './cli.js';

process.exitCode = await run(process.argv.slice(2), {
  version: pkg.version,
  out: (text) => process.stdout.write(`${text}\n`),
  err: (text) => process.stderr.write(`${text}\n`),
});
