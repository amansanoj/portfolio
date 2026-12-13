import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('gallery focus follows the active photo without outlining the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const track = page.locator('.orbit-track');
  await track.focus();
  await expect(track).toHaveCSS('outline-style', 'none');
  await expect(track).toHaveCSS('mask-image', 'none');
  const active = track.locator('.orbit-active');
  await expect(active).toHaveAttribute('href', '/projects/cardputer-now-playing/');
  await expect(active).toHaveCSS('outline-style', 'solid');
  await track.press('ArrowRight');
  await expect(active).toHaveAttribute('href', '/projects/neon-os/');
  await expect(active).toHaveCSS('outline-style', 'solid');
});

test('an index row is selected visually only when there is a preview', async ({ page }) => {
  await page.goto('/projects/');
  const titles = page.locator('.project-register h2 a');
  for (const width of [390, 768, 839, 840, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('#project-preview')).toBeVisible({ visible: width >= 840 });
    const colors = await titles.evaluateAll(links => links.map(a => getComputedStyle(a).color));
    expect(colors[0] === colors[1]).toBe(width < 840);
  }
});

test('cover effects leave prose unobscured in both reading layouts', async ({ page }) => {
  for (const route of ['/projects/macro-pad/', '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/']) {
    await page.goto(route);
    await page.locator('.post-body').evaluate(el => el.scrollIntoView());
    await expect(page.locator('.bottom-blur')).toHaveCSS('visibility', 'hidden');
  }
});
