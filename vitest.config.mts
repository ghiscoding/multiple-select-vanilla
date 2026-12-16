import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/multiple-select-vanilla/src/**/*.ts'],
      exclude: ['**/models/**', '**/__tests__/**', '**/*.interface.ts', '**/*.interfaces.ts'],
      reporter: ['text', 'html'],
    },
  },
});
