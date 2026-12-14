import { expect, test } from '@playwright/test';
import projects from "../../src/generated/projects.json" with { type: "json" };

test('the cover viewer explains a pending request and recovers from a failed original', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const originalFile = projects.find(project => project.slug === 'tether')!.media!.original;
  const cover = '**/projects/tether/' + originalFile;
  // Both the fallback image and the lazy magnifier can request the original.
  await page.route(cover, async route => {
    await pending;
    await route.abort();
  });
  await page.goto('/projects/tether/', { waitUntil: 'domcontentloaded' });
  const opener = page.getByRole('button', { name: /Enlarge image/ }).first();
  await opener.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('status')).toHaveText('Loading image…');
  release();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await page.unroute(cover);
  await dialog.getByRole('button', { name: 'Retry' }).click();
  await expect(dialog.locator('.viewer-viewport')).toHaveAttribute('aria-busy', 'false');
  const original = dialog.locator('img').first();
  await expect(original).toBeVisible();
  expect(await original.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test.describe('mobile search', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });
  test('uses the latest query when the index finishes loading', async ({ page }) => {
    await page.goto('/about/');
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/site-search-*.js', async route => {
      await pending;
      await route.continue();
    });
    await page.getByRole('button', { name: 'Search site' }).tap();
    const dialog = page.getByRole('dialog');
    const input = dialog.getByRole('combobox');
    await input.fill('Tether');
    await expect(dialog.getByRole('status')).toHaveText('Loading search…');
    await input.fill('GardenX');
    release();
    await expect(dialog.getByRole('status')).toHaveText('2 results');
    const results = dialog.getByRole('option');
    await expect(results.first()).toHaveAttribute('href', '/projects/gardenx/');
    await expect(results.last()).toHaveAttribute('href', /\/blog\//);
    await expect(results.first().locator('mark').first()).toHaveText('GardenX');
    await expect(results.first().locator('.search-summary')).toBeVisible();
    await input.fill('no-match'.repeat(250));
    await expect(results).toHaveCount(0);
    await expect(dialog.getByRole('status')).toContainText('No matches');
  });
});

test('an embedded animation still opens if the optional magnifier fails', async ({ page }) => {
  await page.route('**/DialogLens-*.js', route => route.abort());
  await page.goto('/projects/cardputer-now-playing/');
  const opener = page.getByRole('button', { name: /Enlarge image: Now Playing screen with album art/ });
  const failed = page.waitForEvent('requestfailed', request => request.url().includes('DialogLens-'));
  await opener.click();
  await failed;
  const image = page.getByRole('dialog').locator('img').first();
  await expect(image).toHaveAttribute('src', /demo\.gif$/);
  await expect(image).toBeVisible();
  await expect(page.locator('.viewer-viewport')).toHaveAttribute('aria-busy', 'false');
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});
