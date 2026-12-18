import projects from '../../src/generated/projects.json' with { type: 'json' };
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
  await expect(page).toHaveURL(/\/projects\/\?view=gallery$/);
  await expect(page.locator('main h2 a')).toHaveCount(projects.length);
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
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('2026');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`collection metadata uses the same readable color in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const colors = [];
    for (const [route, selector] of [
      ['/projects/', '.project-register li[data-selected=false] .journal-meta'],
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

test('project facets compose with search and sort, and the explicit return restores state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/?category=Hardware&tech=C%2B%2B&sort=title-desc&view=gallery&q=ESP32');
  await expect(page.locator('main h2 a')).toHaveText(['NeonOS', 'Macro Pad', 'Cardputer Now Playing']);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('main h2 a').last().scrollIntoViewIfNeeded();
  await page.locator('main h2 a').last().click();
  const scroll = await page.evaluate(() => JSON.parse(sessionStorage.getItem('/projects/position')!).y as number);
  expect(scroll).toBeGreaterThan(0);
  await page.getByRole('link', { name: 'All Projects' }).first().click();
  await expect(page.getByRole('searchbox')).toHaveValue('ESP32');
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(5);
  await expect(page.getByRole('button', { name: 'Gallery' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Sort')).toHaveValue('title-desc');
  await expect(page.locator('main h2 a')).toHaveCount(3);
  await page.getByRole('button', { name: 'Remove category filter' }).click();
  await expect(page.getByRole('button', { name: 'Remove technology filter' })).toBeVisible();
  await expect(page).not.toHaveURL(/category=/);
});

test('blog popover works with keyboard and restores three facets through All Posts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/blog/?topic=Security&year=2026&tag=Authorization&sort=title-desc');
  const trigger = page.getByRole('button', { name: /^Filters/ });
  await trigger.press('Enter');
  await expect(page.getByLabel('Tag', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('2026');
  const panel = await page.locator('#post-filters').boundingBox();
  expect(panel!.x).toBeGreaterThanOrEqual(0);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(320);
  await page.getByLabel('Tag', { exact: true }).focus();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Tag', { exact: true })).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.locator('main h2 a').first().click();
  await page.getByRole('link', { name: 'All Posts' }).click();
  await expect(page.locator('main h2 a')).toHaveText(['Reporting an Authorization Vulnerability in the CBSE PVR Portal']);
  await expect(page.getByRole('button', { name: 'Remove topic filter' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove tag filter' })).toBeVisible();
});

test('invalid collection values fall back and reset removes the owned parameters', async ({ page }) => {
  await page.goto('/projects/?category=invalid&tech=invalid&sort=bad&view=bad&q=void-9988');
  await expect(page.getByText(/No matching projects/)).toBeVisible();
  await expect(page.getByLabel('Sort')).toHaveValue('default');
  await expect(page.getByRole('button', { name: 'Index' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  const dated = projects.filter(project => project.lastUpdated)
    .sort((a, b) => a.lastUpdated!.localeCompare(b.lastUpdated!));
  const undated = projects.filter(project => !project.lastUpdated);
  for (const [order, entries] of [['oldest', dated], ['newest', [...dated].reverse()]] as const) {
    await page.getByLabel('Sort').selectOption(order);
    await expect(page.locator('main h2 a')).toHaveText([...entries, ...undated].map(project => project.title));
  }
  await page.goto('/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/');
  await expect(page.getByRole('link', { name: 'All Posts' })).toHaveAttribute('href', '/blog/');
});

test('metadata links open the correct project and article filters', async ({ page }) => {
  await page.goto('/projects/tether/');
  await page.getByRole('main').getByRole('link', { name: 'Web', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove category filter' })).toBeVisible();
  await page.locator('.project-register h2 a').filter({ hasText: 'Tether' }).click();
  await page.getByRole('link', { name: 'TypeScript', exact: true }).click();
  await expect(page).toHaveURL(/tech=TypeScript/);
  await page.goto('/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/');
  await page.getByRole('link', { name: 'Authorization', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove tag filter' })).toBeVisible();
  await page.getByRole('link', { name: 'Security', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'Remove topic filter' })).toBeVisible();
  await expect(page.locator('main h2 a')).toHaveCount(2);
});

for (const width of [320, 390, 768, 1920]) {
  test(`collection controls share dimensions and alignment at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    for (const route of ['/projects/?sort=oldest', '/blog/']) {
      await page.goto(route);
      const controls = await page.locator('.collection-toolbar').evaluate(toolbar => {
        const box = (selector: string) => toolbar.querySelector(selector)?.getBoundingClientRect();
        const sort = box(':scope > .collection-select')!;
        const filter = box(':scope > .collection-filter-button')!;
        const views = box(':scope > .collection-views');
        return {
          heights: [box(':scope > .collection-search')!.height, sort.height, filter.height, views?.height ?? sort.height],
          offsets: [Math.abs(sort.top - filter.top), Math.abs(sort.top - (views?.top ?? sort.top))],
          select: getComputedStyle(toolbar.querySelector(':scope > .collection-select select')!).appearance,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(controls.heights).toEqual([46, 46, 46, 46]);
      expect(controls.offsets).toEqual([0, 0]);
      expect(controls.select).toBe('none');
      expect(controls.overflow).toBe(0);
    }
  });
}

test('touch layout controls switch views and stay immediate with reduced motion', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 760 }, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await page.goto('/projects/');
    const gallery = page.getByRole('button', { name: 'Gallery', exact: true });
    await gallery.tap();
    await expect(gallery).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/view=gallery/);
    expect(await page.locator('.collection-views').evaluate(node =>
      getComputedStyle(node, '::before').transitionDuration)).toBe('0s');
    const filters = page.getByRole('button', { name: /^Filters/ });
    await filters.tap();
    const panel = page.locator('#project-filters');
    await expect(panel).toBeVisible();
    const bounds = await panel.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
    await page.getByRole('button', { name: 'Close filters' }).tap();
    await expect(panel).toBeHidden();
  } finally {
    await page.close();
  }
});

test('layout is a preference, independent of active filters', async ({page}) => {
  await page.goto('/projects/');
  await page.getByRole('button', {name:'Gallery'}).click();
  await expect(page).toHaveURL(/view=gallery/);
  await expect(page.getByRole('button', {name:'Reset'})).toHaveCount(0);
  await page.getByRole('searchbox').fill('Macro Pad');
  await page.getByRole('button', {name:'Reset'}).click();
  await expect(page.getByRole('button', {name:'Gallery'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.project-gallery > li')).toHaveCount(projects.length);
});
