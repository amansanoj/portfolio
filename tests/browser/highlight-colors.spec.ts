import { expect, test, type Locator } from '@playwright/test';

async function expectColor(locator: Locator, token: string) {
  const color = await locator.evaluate((element, name) => {
    const probe = document.createElement('span');
    probe.style.color = getComputedStyle(element).getPropertyValue(name).trim();
    document.body.append(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();
    return expected;
  }, token);
  await expect(locator).toHaveCSS('color', color);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });

    test('accent surfaces remap foreground roles and restore defaults', async ({ page }) => {
      await page.goto('/projects/');
      const rows = page.locator('.project-register li.post-entry');
      const first = rows.first(), second = rows.nth(1);
      await expectColor(first.locator('h2 a'), '--primary');
      await expectColor(first.locator('.journal-meta'), '--foreground');
      await expectColor(first.locator('.metadata-link'), '--foreground');
      await expectColor(first.locator('button svg'), '--primary');
      await second.locator('h2 a').hover();
      await expectColor(second.locator('.metadata-link'), '--foreground');
      await expectColor(first.locator('.metadata-link'), '--primary');
      await expectColor(first.locator('h2 a'), '--foreground');

      const filter = page.locator('.collection-filter-button');
      await filter.click();
      await expectColor(filter, '--foreground');
      await expectColor(filter.locator('svg'), '--primary');
      await page.keyboard.press('Escape');
      await page.mouse.move(0, 0);
      const selected = page.locator('.collection-views button[aria-pressed=true]');
      await expectColor(selected.locator('svg'), '--primary');

      await page.locator('.global-trigger').click();
      const search = page.getByRole('dialog', { name: 'Search site' });
      await search.getByRole('combobox').fill('GardenX');
      const hit = search.getByRole('option').first();
      await expectColor(hit, '--primary');
      await expectColor(hit.locator('mark').first(), colorScheme === 'dark' ? '--secondary' : '--secondary-900');
      await expectColor(hit.locator('small'), '--foreground');
      await expectColor(hit.locator('.search-summary'), '--muted-foreground');
      await page.keyboard.press('ArrowDown');
      await expectColor(hit.locator('small'), '--muted-foreground');
      const close = search.getByRole('button', { name: 'Close search' });
      await search.getByRole('combobox').press('Tab');
      await expect(close).toBeFocused();
      await expectColor(close.locator('svg'), '--primary');

      await page.goto('/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/#section-updating-the-connector');
      await expectColor(page.locator('.reading-toc [aria-current]'), '--primary');
    });

    test('solid accent actions keep their contrasting foreground', async ({ page }) => {
      await page.goto('/');
      const action = page.locator('.orbit-links a').first();
      await action.focus();
      await expectColor(action, '--primary-foreground');
      await expectColor(action.locator('svg'), '--primary-foreground');
      const button = page.getByRole('button', { name: 'Next project' });
      await button.hover();
      await expectColor(button, '--primary');
    });
  });
}
