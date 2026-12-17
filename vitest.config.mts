import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/multiple-select-vanilla/src/**/*.ts'],
      exclude: [
        '**/models/**',
        '**/__tests__/**',
        '**/*.interface.ts',
        '**/*.interfaces.ts',
        // This public barrel only re-exports symbols and has no executable statements.
        'packages/multiple-select-vanilla/src/index.ts',
      ],
      thresholds: { lines: 100 },
    },
    reporters: ['default', 'junit'],
    outputFile: {
      junit: './test-report.junit.xml',
    },
  },
});
