import { test } from '@playwright/test';

const ROUTES = [
  '/',
  '/family-members',
  '/financial-accounts',
  '/categories',
  '/transactions',
  '/budgets'
];

test.describe('Lazy routes smoke', () => {
  for (const route of ROUTES) {
    test(`visit ${route}`, async ({ page }) => {
      const logs: Array<{ type: string; text: string }> = [];

      page.on('console', (msg) => {
        logs.push({ type: msg.type(), text: msg.text() });
      });

      page.on('pageerror', (err) => {
        logs.push({ type: 'pageerror', text: err?.message ?? String(err) });
      });

      await page.goto(route);
      await page.waitForTimeout(2000);

      for (const l of logs) console.log(`${route} ${l.type}: ${l.text}`);

      const hasPageError = logs.some((l) => l.type === 'pageerror');
      if (hasPageError) throw new Error(`Runtime errors on ${route}`);
    });
  }
});
