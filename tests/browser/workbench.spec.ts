import { expect, test } from '@playwright/test';

test('Keralam reveals a locally shaped Malayalam word without moving the heading', async ({ page }) => {
  await page.goto('/');
  const place = page.getByRole('button', { name: 'Keralam in Malayalam' });
  await place.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(font => font.family === 'Keralam' && font.status === 'loaded'))).toBe(true);
  const box = await place.boundingBox();
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await place.hover();
  await expect(place.locator('[lang=ml]')).toHaveCSS('opacity', '1');
  expect(await place.boundingBox()).toEqual(box);
  await page.mouse.move(0, 0);
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await place.press('Enter');
  await expect(place).toHaveAttribute('aria-pressed', 'true');
  await place.press('Escape');
  await expect(place).toHaveAttribute('aria-pressed', 'false');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 720 }, reducedMotion: 'reduce' });
  test('the place name toggles without motion', async ({ page }) => {
    await page.goto('/');
    const place = page.locator('.keralam');
    await place.tap();
    await expect(place.locator('[lang=ml]')).toHaveCSS('opacity', '1');
    await expect(place.locator('[lang=ml]')).toHaveCSS('transition-duration', '0s');
    await place.tap();
    await expect(place.locator('[lang=ml]')).toHaveCSS('opacity', '0');
  });
});

test('the desk leads to real work and Surprise me leaves the current entry', async ({ page }) => {
  await page.goto('/projects/');
  await page.locator('.desk-note').click();
  await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
  await page.locator('.footer-name').focus();
  await expect(page.locator('footer .envelope')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Surprise me' }).click();
  await expect(page).toHaveURL(/\/(projects|blog)\/(?!macro-pad\/)[^/]+\/$/);
  await page.locator('footer a[href="/blog/"]').click();
  await page.locator('.desk-note').click();
  await expect(page).toHaveURL(/building-gardenx-for-a-school-farm\/$/);
});
