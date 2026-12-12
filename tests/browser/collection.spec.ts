import { expect, test } from '@playwright/test';

test('project search, category, sort and view survive detail navigation', async ({ page }) => {
  await page.goto('/projects/?category=Hardware&sort=title&view=gallery');
  await expect(page.locator('main h2 a')).toHaveText(['Cardputer Now Playing', 'Macro Pad', 'NeonOS']);
  const search = page.getByRole('searchbox');
  await search.fill('  BLE   Python ');
  await expect(page.locator('main h2 a')).toHaveText('Cardputer Now Playing');
  await page.locator('main h2 a').click();
  await page.goBack();
  await expect(search).toHaveValue('  BLE   Python ');
  await page.getByRole('button', { name: 'Reset' }).press('Enter');
  await expect(search).toBeFocused();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.locator('main h2 a')).toHaveCount(9);
});

test('article text search combines with year and resets on compact screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/blog/?year=2026&sort=oldest');
  const search = page.getByRole('searchbox');
  await search.fill('emudhra certificate');
  await expect(page.locator('main h2 a')).toHaveCount(1);
  await expect(page.getByLabel('Sort')).toHaveValue('oldest');
  await search.fill('no-result-12345');
  await expect(page.getByText(/No matching posts/)).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).press('Enter');
  await expect(search).toHaveValue('');
  await expect(page.getByLabel('Year')).toHaveValue('2026');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`collection metadata uses the same readable color in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const colors = [];
    for (const [route, selector] of [
      ['/projects/', '.project-register .journal-meta'],
      ['/projects/tether/', '.identity .journal-meta'],
      ['/blog/', '.post-byline'],
    ]) {
      await page.goto(route);
      const metrics = await page.locator(selector).first().evaluate(element => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d')!;
        const luminance = (color: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
            .map(channel => channel / 255)
            .reduce((sum, channel, i) => sum + [0.2126, 0.7152, 0.0722][i] *
              (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4), 0);
        };
        const color = getComputedStyle(element).color;
        const foreground = luminance(color);
        const background = luminance(getComputedStyle(document.body).backgroundColor);
        return { color, contrast: (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05) };
      });
      colors.push(metrics.color);
      expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);
    }
    expect(new Set(colors).size).toBe(1);
  });
}
