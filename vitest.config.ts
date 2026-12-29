// Root Vitest configuration for unit, integration, and type tests.
// Integration tests and type tests import the built workspace packages, so run
// `npm run build` (or `npm test`) before invoking Vitest directly.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Vitest 5 uses Vite 8's Oxc transformer. Point the automatic JSX runtime at
  // Tarsier.js so `.tsx` tests and fixtures compile without React installed.
  oxc: {
    jsx: {
      runtime: 'automatic',
      importSource: '@jobet1995/core',
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['packages/*/tests/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**', 'tests/e2e/**'],
    typecheck: {
      enabled: true,
      tsconfig: './tests/tsconfig.json',
      include: ['tests/type-tests/**/*.test-d.ts'],
    },
  },
});
