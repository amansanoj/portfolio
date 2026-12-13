import { expect, test } from '@playwright/test';

test('all migrated diagrams render as readable static vector figures', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 850 } });
  try {
    const page = await context.newPage();
    for (const slug of ['tether', 'macro-pad', 'neon-os', 'cardputer-now-playing', 'terminal-portfolio']) {
      await page.goto('/projects/' + slug + '/');
      const diagram = page.locator('.technical-diagram');
      await expect(diagram.getByRole('img')).toBeVisible();
      await expect(diagram.locator('desc')).toHaveText(/.{12}/);
      await expect(diagram.locator('.node rect').first()).toHaveCSS('rx', '8px');
      await expect(diagram.locator('.node text').first()).toHaveCSS('text-anchor', 'middle');
      await expect(diagram.locator('.node text').first()).toHaveCSS('font-size', '16px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      await expect(diagram.locator('pre, button')).toHaveCount(0);
    }
    await expect(page.locator('.technical-diagram [marker-end]').first()).toBeAttached();
  } finally {
    await context.close();
  }
});

test('theme switches recolor diagrams without reflow and enlargement restores focus', async ({ page }) => {
  await page.goto('/projects/tether/');
  const diagram = page.locator('.technical-diagram');
  const node = diagram.locator('.node rect').first();
  const box = await diagram.boundingBox();
  const fill = await node.evaluate(el => getComputedStyle(el).fill);
  await page.locator('#theme').click();
  await expect.poll(() => node.evaluate(el => getComputedStyle(el).fill)).not.toBe(fill);
  expect((await diagram.boundingBox())?.height).toBe(box?.height);
  const enlarge = diagram.getByRole('button', { name: 'Enlarge diagram' });
  await enlarge.click();
  const viewer = page.getByRole('dialog', { name: 'Image viewer' });
  await expect(viewer).toBeVisible();
  expect(await viewer.locator('img').first().evaluate(async img => {
    await (img as HTMLImageElement).decode();
    return (img as HTMLImageElement).naturalWidth;
  })).toBeGreaterThan(250);
  await page.keyboard.press('Escape');
  await expect(enlarge).toBeFocused();
});
