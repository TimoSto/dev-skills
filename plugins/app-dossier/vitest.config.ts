import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { name: 'app-dossier', include: ['{src,test}/**/*.test.ts'] },
});
