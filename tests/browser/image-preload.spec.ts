import { expect, test } from '@playwright/test';

test('fast connections load gallery artwork without warming unrelated routes', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { effectiveType: '4g' } }));
  const requests: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'image') requests.push(new URL(request.url()).pathname);
  });

  await page.goto('/');
  const images = page.locator('.orbit-track img[loading="eager"]');
  await expect(images).toHaveCount(5);
  await images.evaluateAll(nodes => Promise.all(nodes.map(node => (node as HTMLImageElement).decode())));
  await expect(page.getByRole('button', { name: 'Pause technology strip' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(requests.some(path => path.startsWith('/projects/gardenx/preview-') || path.endsWith('/demo.gif') || path.endsWith('/profiles.png'))).toBe(false);

  requests.length = 0;
  await page.goto('/about/');
  await page.locator('.global-trigger').click();
  await page.getByRole('combobox', { name: 'Search site' }).fill('macro');
  await expect(page.getByRole('option', { name: /Macro Pad/ })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(requests.filter(path => /^\/(projects|blog)\//.test(path))).toEqual([]);
});

test('data saver leaves cross-page artwork on demand', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const requested: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'image') requested.push(new URL(request.url()).pathname);
  });
  await page.goto('/about/');
  await page.locator('.global-trigger').click();
  await expect(page.getByRole('dialog', { name: 'Search site' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(requested.filter(path => /^\/(projects|blog)\//.test(path))).toEqual([]);
});
