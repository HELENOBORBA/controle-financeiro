import { test } from '@playwright/test';

test('capture console and runtime errors on FinancialAccounts page', async ({ page }) => {
  const logs: Array<{ type: string; text: string }> = [];

  page.on('console', (msg) => {
    try {
      logs.push({ type: msg.type(), text: msg.text() });
    } catch (e) {
      logs.push({ type: 'console', text: String(e) });
    }
  });

  page.on('pageerror', (err) => {
    logs.push({ type: 'pageerror', text: err?.message ?? String(err) });
  });

  await page.goto('http://localhost:5173/financial-accounts');
  await page.waitForTimeout(3000);

  // Print collected logs so they appear in the test output
  for (const l of logs) {
    console.log(`${l.type}: ${l.text}`);
  }

  // Fail the test if any uncaught page errors were observed
  const hasPageError = logs.some((l) => l.type === 'pageerror');
  if (hasPageError) {
    throw new Error('Page had runtime errors; see logs above');
  }
});
