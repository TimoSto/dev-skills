import { parseArgs } from 'node:util';
import { checkDossier } from './dossier.js';
import { DossierReadError, errorMessage } from './errors.js';
import { readDossierFolder } from './folder.js';

export const EXIT = { ok: 0, invalid: 1, usage: 3, internal: 4 } as const;

export const GUIDES = ['browser', 'signing-in'] as const;
export type Guide = (typeof GUIDES)[number];

const USAGE = `Usage: app-dossier validate <path> [--json] | app-dossier format | app-dossier guide <${GUIDES.join('|')}>`;

const HELP = `${USAGE}

  validate <path>   Check a dossier folder
  format            Print the description of the format, as markdown
  guide <topic>     Print guidance that skills share, as markdown: ${GUIDES.join(', ')}
  --json            Print the result, or the error, as JSON
  --version         Print the version
  --help            Print this help

Exit codes: 0 valid, 1 invalid, 3 wrong usage or a folder that can't be read, 4 a bug`;

class UsageError extends Error {
  override name = 'UsageError';
}

export interface CliIo {
  version: string;
  /** The description of the format. */
  format(): Promise<string>;
  guide(topic: Guide): Promise<string>;
  out(text: string): void;
  err(text: string): void;
}

/** Runs the command and returns its exit code. */
export async function run(args: string[], io: CliIo): Promise<number> {
  // Not from the parsed options: the error about a wrong option must be JSON too.
  const json = args.includes('--json');
  try {
    const { values, positionals } = parse(args);
    if (values.help) {
      io.out(HELP);
      return EXIT.ok;
    }
    if (values.version) {
      io.out(io.version);
      return EXIT.ok;
    }
    const [command, path, ...more] = positionals;
    if (command === 'format' && path === undefined && !json) {
      io.out((await io.format()).trimEnd());
      return EXIT.ok;
    }
    if (command === 'guide' && more.length === 0 && !json) {
      const topic = GUIDES.find((known) => known === path);
      if (topic === undefined) throw new UsageError(USAGE);
      io.out((await io.guide(topic)).trimEnd());
      return EXIT.ok;
    }
    if (command !== 'validate' || path === undefined || more.length > 0) {
      throw new UsageError(USAGE);
    }
    return await validate(path, json, io);
  } catch (error) {
    const expected = error instanceof UsageError || error instanceof DossierReadError;
    const message = errorMessage(error);
    io.err(`app-dossier: ${message}`);
    const type = expected ? error.name : 'InternalError';
    if (json) io.out(JSON.stringify({ error: { type, message } }));
    return expected ? EXIT.usage : EXIT.internal;
  }
}

function parse(args: string[]) {
  const flag = { type: 'boolean' } as const;
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: { json: flag, help: { ...flag, short: 'h' }, version: flag },
    });
  } catch (error) {
    throw new UsageError(errorMessage(error), { cause: error });
  }
}

async function validate(path: string, json: boolean, io: CliIo): Promise<number> {
  const report = checkDossier(await readDossierFolder(path));
  const { root, apps, notes, problems, warnings } = report;
  const status = problems.length === 0 ? 'valid' : 'invalid';
  if (json) {
    io.out(JSON.stringify({ status, ...report }));
  } else {
    for (const p of problems) io.out(`${p.file}: ${p.message}`);
    for (const w of warnings) io.out(`warning: ${w.file}: ${w.message}`);
    const warned = warnings.length > 0 ? `, ${warnings.length} warning(s)` : '';
    io.out(
      status === 'valid'
        ? `${root} is valid: ${apps} app(s), ${notes} shared note(s)${warned}`
        : `${problems.length} problem(s)${warned} in ${root}`,
    );
  }
  return status === 'valid' ? EXIT.ok : EXIT.invalid;
}
