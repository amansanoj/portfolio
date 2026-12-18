import { expect, test } from '@playwright/test';

test('eager images finish before responsive previews warm once per session on a fast connection', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { effectiveType: '4g' } }));
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  let initialRequested = false;
  const requests: string[] = [];
  page.on('request', request => {
    if(request.resourceType() === 'image') requests.push(new URL(request.url()).pathname);
  });
  await page.route('**/projects/cardputer-now-playing/feature-*.webp', async route => {
    initialRequested = true;
    await held;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  try {
    await expect.poll(() => initialRequested).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-image-warmup','page');
    await expect(page.locator('.orbit-track img[loading="eager"]')).toHaveCount(5);
    expect(requests).not.toContain('/projects/macro-pad/profiles.png');
  } finally { release(); }
  await expect(page.locator('html')).toHaveAttribute('data-image-warmup','ready', { timeout: 30000 });
  expect(requests).not.toContain('/projects/macro-pad/profiles.png');
  expect(requests).not.toContain('/projects/cardputer-now-playing/demo.gif');
  expect(requests.filter(path => path.startsWith('/projects/gardenx/preview-'))).toHaveLength(1);
  await expect.poll(() => page.locator('.orbit-track img').evaluateAll(images =>
    images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  requests.length=0;
  await page.goto('/about/');
  await expect(page.locator('html')).toHaveAttribute('data-image-warmup','ready');
  expect(requests.filter(url => /^\/(projects|blog)\//.test(url))).toEqual([]);
});

test('data saver leaves cross-page artwork on demand', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  await page.goto('/about/');
  await expect(page.locator('html')).toHaveAttribute('data-image-warmup', 'skipped');
});
