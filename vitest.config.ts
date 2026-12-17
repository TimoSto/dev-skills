import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { projects: ['{plugins,tools}/*/vitest.config.ts'] } });
