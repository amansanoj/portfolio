import { test, expect } from '@playwright/test';

test('desktop assembly follows scroll and can be skipped and replayed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const exhibit = page.locator('.neon-exhibit');
  const parts = exhibit.locator('.neon-part');
  await expect(exhibit).toHaveAttribute('data-mode', 'scroll');
  await expect(parts).toHaveCount(8);
  await expect(exhibit.getByText('Board assembly')).toBeVisible();
  await page.evaluate(() => {
    const exhibit = document.querySelector<HTMLElement>('.neon-exhibit')!;
    const stage = exhibit.querySelector<HTMLElement>('.neon-stage')!;
    const start = window.scrollY + exhibit.getBoundingClientRect().top - 24;
    scrollTo({ top: start + .90 * (exhibit.offsetHeight - stage.offsetHeight), behavior: 'instant' });
  });
  await expect(exhibit.getByText('Booting NeonOS')).toBeVisible();
  await expect(exhibit.locator('.neon-boot-wordmark')).toHaveText('NeonOS');
  await exhibit.getByRole('button', { name: 'Skip to demo' }).click();
  await expect(exhibit.getByText('System online')).toBeVisible();
  await exhibit.getByRole('button', { name: 'Replay assembly' }).click();
  await expect(exhibit.getByText('Board assembly')).toBeVisible();
});

test('mobile step buttons assemble and power the board', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/');
  const exhibit = page.locator('.neon-exhibit');
  await expect(exhibit).toHaveAttribute('data-mode', 'steps');
  await exhibit.getByRole('button', { name: 'Assemble', exact: true }).tap();
  await exhibit.getByRole('button', { name: 'Power on', exact: true }).tap();
  await expect(exhibit.getByText('System online')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await context.close();
});

test('reduced motion exposes light controls and keeps OLED readouts in sync', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const exhibit = page.locator('.neon-exhibit');
  await expect(exhibit).toHaveAttribute('data-mode', 'static');
  await expect(exhibit.getByText('System online')).toBeVisible();
  const power = exhibit.getByRole('button', { name: 'Light power' });
  await power.focus();
  await page.keyboard.press('Space');
  await expect(power).toHaveAttribute('aria-pressed', 'false');
  await expect(exhibit.locator('.neon-oled')).toContainText('Off');
  await exhibit.getByRole('slider', { name: 'Brightness' }).press('Home');
  await expect(exhibit.locator('.neon-oled')).toContainText('0%');
  await exhibit.getByRole('button', { name: 'Amber' }).click();
  await expect(exhibit.locator('.neon-oled')).toContainText('255,152,101');
  await expect(page.locator('.spotlight-card')).toHaveCount(0);
  await expect(page.locator('.landing-feature')).toHaveCount(3);
  await expect(page.locator('.landing-posts .post-preview')).toHaveCount(3);
});
