import { defineConfig } from '@playwright/test';

// Testes de navegador (hoje, a auditoria WCAG AA em tests/a11y.spec.ts) sobre o
// build das demos; `tests/preparar.ts` builda antes. Rode com `npm run a11y`.
export default defineConfig({
  testDir: 'tests',
  globalSetup: './tests/preparar.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: { browserName: 'chromium' },
});
