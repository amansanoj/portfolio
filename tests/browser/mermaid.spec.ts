import { chooseTheme } from './theme-preference';
import { expect, test } from '@playwright/test';

test('all migrated diagrams render as readable static vector figures', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 850 } });
  try {
    const page = await context.newPage();
    const roles = {
      tether: { supporting: 0, corrective: 1 },
      'macro-pad': { supporting: 0, corrective: 0 },
      'neon-os': { supporting: 3, corrective: 0 },
      'cardputer-now-playing': { supporting: 1, corrective: 0 },
      'terminal-portfolio': { supporting: 1, corrective: 0 },
    };
    for (const [slug, counts] of Object.entries(roles)) {
      await page.goto('/projects/' + slug + '/');
      const diagram = page.locator('.technical-diagram');
      await expect(diagram.getByRole('img')).toBeVisible();
      await expect(diagram.locator('desc')).toHaveText(/.{12}/);
      await expect(diagram.locator('.node rect').first()).toHaveCSS('rx', '8px');
      await expect(diagram.locator('.node text').first()).toHaveCSS('text-anchor', 'middle');
      await expect(diagram.locator('.node text').first()).toHaveCSS('font-size', '16px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      await expect(diagram.locator('pre, button')).toHaveCount(0);
      await expect(diagram.locator('.node.supporting')).toHaveCount(counts.supporting);
      await expect(diagram.locator('.node.corrective')).toHaveCount(counts.corrective);
      const supportPaths = diagram.locator('.flowchart-link.supporting');
      await expect(supportPaths).toHaveCount(counts.supporting);
      if (counts.supporting) {
        const stroke = await diagram.locator('.node.supporting rect').first().evaluate(el => getComputedStyle(el).stroke);
        await expect(supportPaths.first()).toHaveCSS('stroke', stroke);
      }
      if (slug === 'tether') {
        await expect(diagram.locator('.flowchart-link')).toHaveCount(5);
        await expect(diagram.locator('.edgeLabel text')).toHaveText('No adjustment');
      }
      const correctivePath = diagram.locator('.flowchart-link.edge-pattern-dotted');
      await expect(correctivePath).toHaveCount(counts.corrective);
      if (counts.corrective) await expect(correctivePath).toHaveCSS('stroke-dasharray', '4px, 3px');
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
  await chooseTheme(page, 'Dark');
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
