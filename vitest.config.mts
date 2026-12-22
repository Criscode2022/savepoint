import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts', 'neon/**/*.spec.ts'],
    setupFiles: ['src/testing/setup.ts'],
  },
});
