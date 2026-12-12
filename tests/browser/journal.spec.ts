import { expect, test } from '@playwright/test';

test('code can be copied using the keyboard', async ({ browser }) => {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/blog/2026-07-11-transferring-files-to-an-iphone-with-vlc/');
    const example = page.locator('.journal-code').first();
    const copy = example.getByRole('button', { name: 'Copy code' });
    await copy.focus();
    await page.keyboard.press('Enter');
    await expect(example.getByRole('status')).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await example.locator('pre').textContent());
  } finally {
    await context.close();
  }
});

test('adjacent project and article links follow collection order', async ({ page }) => {
  await page.goto('/projects/macro-pad/');
  const nextProject = page.getByRole('navigation', { name: 'Project navigation' }).getByRole('link', { name: 'Next project Tether' });
  await nextProject.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/tether\/$/);
  await expect(page.getByRole('link', { name: 'Previous project Macro Pad' })).toHaveAttribute('href', '/projects/macro-pad/');

  await page.goto('/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/');
  await page.getByRole('link', { name: 'Older article A Daily Coding Routine with NeetCode' }).click();
  await expect(page.locator('h1')).toHaveText('A Daily Coding Routine with NeetCode');
});

test('project index responds to keyboard selection and preserves links in gallery view', async ({ page }) => {
  await page.goto('/projects/');
  const preview = page.getByRole('button', { name: 'Preview Tether', exact: true });
  await preview.focus();
  await page.keyboard.press('Enter');
  await expect(preview).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.project-inspector-preview h3')).toHaveText('Tether');
  await page.getByRole('button', { name: 'Gallery', exact: true }).click();
  await expect(page.locator('.project-gallery h2 a').filter({ hasText: 'Tether' })).toHaveAttribute('href', '/projects/tether/');
});

test('workbench selector updates the linked project', async ({ page }) => {
  await page.goto('/about/');
  const selector = page.getByRole('group', { name: 'Workbench photographs' });
  const button = selector.getByRole('button', { name: 'Show Macro Pad' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.about-feature figcaption a')).toHaveAttribute('href', '/projects/macro-pad/');
});

test('project filters persist between views and All restores every entry', async ({ page }) => {
  await page.goto('/projects/');
  const filters = page.getByLabel('Category', { exact: true });
  const entries = page.locator('main h2 a:visible');
  const total = await entries.count();
  await page.getByRole('button', { name: /^Filters/ }).click();
  await filters.selectOption('Hardware');
  await page.keyboard.press('Escape');
  const hardware = await entries.allTextContents();
  expect(hardware.length).toBeGreaterThan(0);
  expect(hardware.length).toBeLessThan(total);
  await page.getByRole('button', { name: 'Gallery', exact: true }).click();
  await expect(entries).toHaveText(hardware);
  await page.getByRole('button', { name: 'Remove category filter' }).click();
  await expect(entries).toHaveCount(total);
});

test('search matches article titles, reports empty results and clears', async ({ page }) => {
  await page.goto('/blog/');
  const search = page.getByRole('searchbox', { name: 'Search posts' });
  const titles = page.locator('main h2 a');
  const total = await titles.count();
  await search.fill('  NEETCODE  ');
  await expect(titles).toHaveText(['A Daily Coding Routine with NeetCode']);
  await search.fill('no-match-99999');
  await expect(titles).toHaveCount(0);
  await expect(page.getByText(/No matching posts/)).toBeVisible();
  await search.clear();
  await expect(titles).toHaveCount(total);
});
