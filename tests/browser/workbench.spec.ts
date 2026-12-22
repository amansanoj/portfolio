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
  await expect(page.locator('footer .signal')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Surprise me' }).click();
  await expect(page).toHaveURL(/\/(projects|blog)\/(?!macro-pad\/)[^/]+\/$/);
  await page.locator('footer a[href="/blog/"]').click();
  await page.locator('.desk-note').click();
  await expect(page).toHaveURL(/building-gardenx-for-a-school-farm\/$/);
});

test('the assembly bench places and retrieves the chip with keyboard and touch', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 720 } });
  await page.goto('/');
  const bench = page.getByRole('button', { name: 'Place chip on circuit board' });
  await bench.tap();
  await expect(bench).toHaveAttribute('aria-pressed', 'true');
  await expect(bench.locator('.carriage')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 34, 0)');
  await expect(bench.locator('.nozzle')).toHaveCSS('transition-duration', '0s');
  const carriage = await bench.locator('.carriage > path').first().boundingBox();
  const nozzle = await bench.locator('.nozzle > path').first().boundingBox();
  expect(nozzle!.y).toBeLessThanOrEqual(carriage!.y + carriage!.height);
  await bench.press('Space');
  await expect(bench).toHaveAttribute('aria-pressed', 'false');
  await expect(bench.locator('.carriage')).toHaveCSS('transform', 'none');
  await page.close();
});

for (const colorScheme of ['dark', 'light'] as const) {
  test(`gold machine details use their contrasting foreground in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    const bench = page.locator('.assembly');
    const colors = await bench.evaluate(element => {
      const gold = element.querySelector('.machine-gold')!;
      const inks = element.querySelectorAll('.machine-gold, .carriage > path:last-of-type');
      const probe = document.createElement('span');
      probe.style.color = 'var(--secondary-foreground)';
      element.append(probe);
      const expected = getComputedStyle(probe).color;
      probe.remove();
      return { expected, fill: getComputedStyle(gold).fill, inks: Array.from(inks, path =>
        path.matches('.machine-gold') ? getComputedStyle(path).stroke : getComputedStyle(path).fill) };
    });
    expect(colors.fill).not.toBe(colors.expected);
    expect(new Set(colors.inks)).toEqual(new Set([colors.expected]));
  });
}
