import { expect, test } from '@playwright/test';

test.describe('Offline Service Worker preserves HTTP 404', () => {
  test('serves HTTP 404 offline for missing routes and recovers home', async ({
    context,
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (!reg.active) throw new Error('SW not active');
    });
    await page.reload();

    await context.setOffline(true);
    const offlineRes = await page.goto('/offline/missing/carrier');
    expect(offlineRes?.status()).toBe(404);
    await expect(page.getByRole('link', { name: /Return to Live Signal/i })).toBeVisible();

    await page.getByRole('link', { name: /Return to Live Signal/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
