import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Receiver interaction, accessibility, reduced-motion, and 360px mobile layout', () => {
  test('keyboard flow tunes onto worn mark, unlocks night operator entry, resets cleanly, and passes axe-core', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedAssets: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('status of 404')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().endsWith('/weather/moon')) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/weather/moon');

    await expect(page.getByRole('link', { name: /Return to Live Signal/i })).toBeVisible();
    const audioBtn = page.getByRole('button', { name: /Audio: Silent/i });
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'false');

    // Focus/Activate: Lock onto worn mark at 96.8 MHz via keyboard
    await page.getByRole('button', { name: /Lock to Worn Mark/i }).press('Enter');
    await expect(page.getByText(/LUNAR FORECAST · FINAL ENTRY/i)).toBeVisible();
    await expect(page.getByText(/Do not correct the lunar chart/i)).toBeVisible();

    // Language switch EN -> HI -> ES -> EN
    await page.getByRole('button', { name: 'HI', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByRole('button', { name: 'EN', exact: true }).click();

    // axe-core audit while locked & transcript visible
    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);

    // Reset state returns to standby
    await page.getByRole('button', { name: /Clear \/ Detune/i }).press('Enter');
    await expect(page.getByText(/carrier drift/i)).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(failedAssets).toEqual([]);
  });

  test('visit 2 quotes prior URL and visit 3 unlocks night-shift operator & hidden carrier', async ({
    page,
  }) => {
    await page.goto('/first-lost');
    await expect(page.getByText(/VISIT 1/i)).toBeVisible();
    await expect(page.getByText(/carrier drift/i)).toBeVisible();

    await page.goto('/second-lost');
    await expect(page.getByText(/MEMORY BUFFER · VISIT 2/i)).toBeVisible();
    await expect(page.getByText(/\/first-lost/)).toBeVisible();

    await page.goto('/third-lost');
    await expect(page.getByText(/NIGHT SHIFT · VISIT 3/i)).toBeVisible();
    await expect(page.getByText(/HIDDEN CARRIER · UNLOCKED/i)).toBeVisible();
  });

  test('360px mobile layout has no horizontal overflow and reduced-motion works cleanly', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/weather/moon');
    await page.getByRole('button', { name: /Lock to Worn Mark/i }).click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    await expect(page.getByRole('link', { name: /Return to Live Signal/i })).toBeVisible();
  });
});
