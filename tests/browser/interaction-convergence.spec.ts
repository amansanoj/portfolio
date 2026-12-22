import { expect, test } from '@playwright/test';
import { chooseTheme } from './theme-preference';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`selection, prose links and selected search results match Brand in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/blog/2025-06-07-building-gardenx-for-a-school-farm/');
    const selection = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--text)';
      document.body.append(probe);
      const foreground = getComputedStyle(probe).color;
      probe.remove();
      const nodes = ['main h1', 'main p', '.post-body p a'].map(selector => document.querySelector(selector)!);
      const sample = document.createElement('div');
      sample.innerHTML = '<code>sample</code><input value="sample">';
      document.body.append(sample);
      const matches = [...nodes, ...sample.children].map(node => {
        const style = getComputedStyle(node, '::selection');
        return [style.backgroundColor, style.color, style.webkitTextFillColor];
      });
      sample.remove();
      return { foreground, matches };
    });
    for (const [background, color, fill] of selection.matches) {
      expect(background).toContain(colorScheme === 'dark' ? '/ 0.28)' : '/ 0.32)');
      expect(color).toBe(selection.foreground);
      expect(fill).toBe(selection.foreground);
    }

    const link = page.locator('.post-body p a').first();
    const ink = await link.evaluate(node => getComputedStyle(node).color);
    await expect(link).toHaveCSS('text-decoration-thickness', '1.5px');
    await link.focus();
    await link.hover();
    await expect(link).toHaveCSS('color', ink);
    await expect(link).toHaveCSS('text-decoration-thickness', '2px');
    await expect(link).toHaveCSS('text-decoration-color', 'oklch(0.7697 0.15 70.06)');
    await expect(link).toHaveCSS('outline-style', 'solid');

    await page.locator('.global-trigger').click();
    const dialog = page.getByRole('dialog', { name: 'Search site' });
    await dialog.getByRole('combobox').fill('macro');
    const result = dialog.getByRole('option').first();
    await result.hover();
    await expect(result).toHaveAttribute('aria-selected', 'true');
    const mark = result.locator('mark').first();
    const actual = await mark.evaluate((node, dark) => {
      const probe = document.createElement('span');
      probe.style.color = dark ? 'var(--secondary)' : 'var(--secondary-900)';
      probe.style.backgroundColor = dark ? 'var(--secondary-950)' : 'var(--secondary-100)';
      node.append(probe);
      const pair = [getComputedStyle(node).color, getComputedStyle(node).backgroundColor];
      const expected = [getComputedStyle(probe).color, getComputedStyle(probe).backgroundColor];
      probe.remove();
      return { pair, expected };
    }, colorScheme === 'dark');
    expect(actual.pair).toEqual(actual.expected);
  });
}

test('System can be restored after an explicit theme and follows OS appearance', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await chooseTheme(page, 'Dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await chooseTheme(page, 'System');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#theme')).toBeFocused();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await page.locator('#theme').press('Enter');
  const system = page.getByRole('button', { name: 'System', exact: true });
  await expect(system).toHaveAttribute('aria-pressed', 'true');
  await system.focus();
  await expect(system).toHaveCSS('outline-style', 'solid');
  const selected = await system.evaluate(element => getComputedStyle(element).backgroundColor);
  await system.hover();
  await page.mouse.down();
  await expect(system).toHaveCSS('background-color', selected);
  await page.mouse.up();
  // Activating the selected preference also closes the popover.
  await page.locator('#theme').press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.locator('#theme')).toBeFocused();
});
