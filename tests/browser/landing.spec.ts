import { expect, test } from '@playwright/test';

test('project console switches with keyboard and drag', async ({ page }) => {
  await page.goto('/');
  const choice = page.getByRole('button', { name: /Show Cardputer/ });
  await choice.focus();
  await page.keyboard.press('Space');
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  const stage = await page.locator('.photo-stage').boundingBox();
  if (!stage) throw new Error('Missing photo stage');
  const x = stage.x + stage.width / 2, y = stage.y + stage.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 85, y, { steps: 6 });
  await page.mouse.up();
  const link = page.locator('.photo-caption a');
  await expect(link).toHaveText(/NeonOS/);
  await link.click();
  await expect(page).toHaveURL(/\/projects\/neon-os\/$/);
});

test('profile comparison exposes the original image for the chosen mapping', async ({ page }) => {
  await page.goto('/');
  await page.getByText('VSCodium', { exact: true }).click();
  const active = page.locator('.journal-profile:visible');
  await expect(active.locator('figcaption')).toContainText('issue tracker');
  await active.getByRole('button').click();
  await expect(page.getByRole('dialog').locator('img').first()).toHaveAttribute('src', '/projects/macro-pad/profiles.png');
  await page.keyboard.press('Escape');
  await expect(active.getByRole('button')).toBeFocused();
});

test('journal figures stay operable on touch with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: /Show Cardputer/ }).tap();
  await expect(page.locator('.photo-caption a')).toHaveText(/Cardputer/);
  await expect(page.locator('.photo-print[data-active=true]')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.landing-feature')).toHaveCount(3);
  await expect(page.locator('.landing-posts article')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test('prerendered project and writing links work before hydration', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Read the Macro Pad case study' });
  await expect(link).toBeVisible();
  await expect(page.locator('.landing-posts article a')).toHaveCount(3);
  await link.click();
  await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
  await context.close();
});

test('the selected project photo carries its identity into the case study', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const photo = page.locator('.photo-print[data-active=true]');
  await expect(photo).toHaveCSS('view-transition-name', 'product-neon-os');
  await page.locator('.photo-caption a').click();
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'product-neon-os');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'none');
});

test('arrow keys select adjacent builds and drift correction has separate start and release thresholds', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Show NeonOS' }).press('ArrowLeft');
  const tether = page.getByRole('button', { name: 'Show Tether' });
  await expect(tether).toBeFocused();
  await expect(tether).toHaveAttribute('aria-pressed', 'true');
  const slider = page.getByRole('slider', { name: /Player drift/ });
  const action = page.locator('.drift output');
  for (const [value, expected] of [[-2, 'Speed up'], [-.4, 'Normal speed'], [3, 'Normal speed'], [3.1, 'Slow down']] as const) {
    await slider.fill(String(value));
    await expect(action).toHaveText(expected);
  }
});

test('project keys receive real pointer events with perspective enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const label of ['Tether', 'Cardputer', 'Macro Pad', 'NeonOS']) {
      const key = page.getByRole('button', { name: 'Show ' + label });
      await key.hover();
      await key.click();
      await expect(page.locator('.photo-caption a')).toContainText(label);
    }
  }
});
