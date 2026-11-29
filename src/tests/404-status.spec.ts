import { expect, test } from '@playwright/test';

test.describe('HTTP 404 semantics and deterministic receiver SSR', () => {
  test('shallow, nested, and /weather/moon routes return real HTTP 404 with distinct transmissions', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('status of 404')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const ghostRes = await page.goto('/ghost');
    expect(ghostRes?.status()).toBe(404);
    expect(ghostRes?.headers()['x-last-transmission']).toBeTruthy();
    await expect(page.locator('main')).toContainText('/ghost');

    const nestedRes = await page.goto('/deep/lost/page');
    expect(nestedRes?.status()).toBe(404);
    expect(nestedRes?.headers()['x-last-transmission']).toBeTruthy();
    expect(nestedRes?.headers()['x-last-transmission']).not.toBe(
      ghostRes?.headers()['x-last-transmission'],
    );
    await expect(page.locator('main')).toContainText('/deep/lost/page');

    const moonRes = await page.goto('/weather/moon');
    expect(moonRes?.status()).toBe(404);
    await expect(page.getByText(/HTTP 404 · K-\d+ · 96\.8 MHz/)).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('valid station routes return HTTP 200 and typo /archve suggests /archive', async ({
    page,
  }) => {
    const homeRes = await page.goto('/');
    expect(homeRes?.status()).toBe(200);

    const typoRes = await page.goto('/archve');
    expect(typoRes?.status()).toBe(404);
    await expect(page.getByRole('link', { name: /\/archive/i })).toBeVisible();
  });
});
