import { expect, test } from '@playwright/test';

test('project index opens the selected case study using the keyboard', async ({ page }) => {
  await page.goto('/');
  const choices = page.getByRole('group', { name: 'Selected projects' }).getByRole('radio');
  await expect(choices).toHaveCount(3);
  await expect(choices.first()).toBeChecked();
  await choices.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(choices.nth(1)).toBeChecked();
  const link = page.getByRole('link', { name: 'Explore Macro Pad', exact: true });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
});

test('profile comparison exposes the original image for the chosen mapping', async ({ page }) => {
  await page.goto('/');
  await page.getByText('VSCodium', { exact: true }).click();
  const active = page.locator('.journal-profile:visible');
  await expect(active.locator('figcaption')).toContainText('issue tracker');
  await active.getByRole('button').click();
  await expect(page.getByRole('dialog').locator('img').first()).toHaveAttribute('src', '/projects/macro-pad/profiles.png');
  await page.keyboard.press('Escape');
  await expect(active.getByRole('button')).toBeFocused();
});

test('journal figures stay operable on touch with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('label[for="figure-tether"]').tap();
  await expect(page.getByRole('link', { name: 'Explore Tether', exact: true })).toBeVisible();
  await expect(page.locator('.journal-plate:visible')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.landing-feature')).toHaveCount(3);
  await expect(page.locator('.landing-posts article')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test('prerendered project and writing links work before hydration', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('label[for="figure-macro-pad"]').click();
  const link = page.getByRole('link', { name: 'Explore Macro Pad', exact: true });
  await expect(link).toBeVisible();
  await expect(page.locator('.landing-posts img')).toHaveCount(3);
  await link.click();
  await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
  await context.close();
});
