import { expect, test } from '@playwright/test';

test('arrow keys cycle through the gallery and Enter opens the active project', async ({ page }) => {
  await page.goto('/');
  const track = page.locator('.orbit-track');
  const active = track.locator('.orbit-active');
  await expect(active).toHaveAttribute('href', '/projects/cardputer-now-playing/');
  await track.press('ArrowLeft');
  await expect(active).toHaveAttribute('href', '/projects/macro-pad/');
  await track.press('ArrowRight');
  await track.press('ArrowRight');
  await expect(active).toHaveAttribute('href', '/projects/neon-os/');
  await active.press('Enter');
  await expect(page).toHaveURL(/\/projects\/neon-os\/$/);
});

test('dragging the active photo advances without following the link', async ({ page }) => {
  await page.goto('/');
  const photo = page.locator('.orbit-active');
  await photo.hover();
  const box = await photo.boundingBox();
  if (!box) throw new Error('Missing active photo');
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 110, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(photo).toHaveAttribute('href', '/projects/neon-os/');
  await expect(page).toHaveURL('/');
});

test('project previews respond to pointer and keyboard selection', async ({ page }) => {
  await page.goto('/');
  const selected = page.locator('.build-entry[data-active=true]');
  await page.locator('.build-entry[href="/projects/tether/"]').hover();
  await expect(selected).toContainText('Tether');
  const neon = page.locator('.build-entry[href="/projects/neon-os/"]');
  await neon.focus();
  await expect(selected).toContainText('NeonOS');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/neon-os\/$/);
});

test('gallery and static technology list work on touch with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Next project' }).tap();
    await expect(page.locator('.orbit-active')).toHaveAttribute('href', '/projects/neon-os/');
    await expect(page.locator('.orbit-active')).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.language-static')).toBeVisible();
    await expect(page.locator('.build-entry')).toHaveCount(4);
    await expect(page.locator('.landing-posts article')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});

test('prerendered project and writing links work before hydration', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('.landing-posts article a')).toHaveCount(3);
    await page.locator('#projects a[href="/projects/macro-pad/"]').click();
    await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
  } finally {
    await context.close();
  }
});

test('the selected project photo carries its identity into the case study', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const photo = page.locator('.orbit-active img');
  await expect(photo).toHaveCSS('view-transition-name', 'product-cardputer-now-playing');
  await photo.click();
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'product-cardputer-now-playing');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'none');
});

test('gallery controls and social links remain available across breakpoints', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.orbit');
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of [/GitHub/i, /LinkedIn/i, /Explore projects/i]) {
      await expect(hero.getByRole('link', { name })).toBeVisible();
    }
    await hero.getByRole('button', { name: 'Next project' }).click();
    await expect(hero.locator('.orbit-active')).toHaveAttribute('href', '/projects/neon-os/');
    await hero.getByRole('button', { name: 'Previous project' }).click();
    await expect(hero.locator('.orbit-active')).toHaveAttribute('href', '/projects/cardputer-now-playing/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('technology strip can be paused and resumed from the keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const pause = page.getByRole('button', { name: 'Pause technology strip' });
  await pause.press('Space');
  await page.getByRole('button', { name: 'Resume technology strip' }).press('Enter');
  await expect(pause).toBeFocused();
});
