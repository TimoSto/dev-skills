import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsdown';

// A plugin is installed without its npm dependencies, so everything is bundled.
const BUNDLED = ['valibot', 'yaml'];

export default defineConfig({
  entry: { cli: 'src/main.ts' },
  format: 'esm',
  platform: 'node',
  target: 'node22',
  dts: false,
  deps: { onlyBundle: BUNDLED },
  hooks: {
    'build:done': async () => {
      const notices = BUNDLED.map(async (name) => {
        const file = ['LICENSE', 'LICENSE.md'].map((f) => `node_modules/${name}/${f}`);
        const text = await readFile(file[0]!, 'utf8').catch(() => readFile(file[1]!, 'utf8'));
        return `## ${name}\n\n\`\`\`\n${text.trim()}\n\`\`\`\n`;
      });
      const head = '# Third-party notices\n\n`dist/cli.mjs` contains these packages.\n';
      await writeFile('THIRD_PARTY_NOTICES.md', [head, ...(await Promise.all(notices))].join('\n'));
    },
  },
});
