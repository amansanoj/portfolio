import { test, expect } from '@playwright/test';
import projects from '../../src/generated/projects.json' with { type: 'json' };

test('directory keeps a complete preview while a superseded image decodes', async ({ page }) => {
  // Isolate demand-driven decoding from speculative background requests.
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/tether/preview-*.webp', async route => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/projects/');
    // Playwright can scroll a moving link into view during the entrance animation.
    await page.evaluate(() => Promise.all(document.getAnimations()
      .filter(a => a instanceof CSSAnimation && a.animationName === 'arrive')
      .map(a => a.finished)));
    const preview = page.locator('#project-preview h3');
    const pending = page.waitForRequest('**/tether/preview-*.webp');
    await page.locator('.project-register h2 a').nth(1).hover();
    await pending;
    await expect(preview).toHaveText('Macro Pad');
    await page.locator('.project-register h2 a').nth(2).hover();
    await expect(preview).toHaveText('NeonOS');
    const loaded = page.waitForResponse('**/tether/preview-*.webp');
    release();
    await (await loaded).finished();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(preview).toHaveText('NeonOS');
    expect(await page.evaluate(() => scrollY)).toBe(0);
  } finally { release(); }
});

test('category metadata drives both directory layouts', async ({ page }) => {
  await page.goto('/projects/');
  for (const category of ['Hardware', 'Web', 'Tools']) {
    await page.getByRole('button', { name: /^Filters/ }).click();
    await page.getByLabel('Category', { exact: true }).selectOption(category);
    await page.keyboard.press('Escape');
    const titles = projects.filter(p => p.category === category).map(p => p.title);
    for (const name of ['Gallery', 'Index']) {
      await page.getByRole('button', { name, exact: true }).click();
      await expect(page.locator('main h2 a')).toHaveText(titles);
    }
  }
});

test('the directory, opening and adjacent link share a unique product identity', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('#project-preview figure')).toHaveCSS('view-transition-name', 'product-macro-pad');
  await page.locator('.project-register h2 a').first().press('Enter');
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'product-macro-pad');
  await expect(page.locator('.neighbor span[aria-hidden]')).toHaveCSS('view-transition-name', 'product-tether');
  await page.locator('.neighbor').press('Enter');
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'product-tether');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', 'none');
});

test('compact touch browsing opens a project directly and exposes its resources', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: {width: 360, height: 800}, reducedMotion: 'reduce' });
  try {
    await page.goto('/projects/');
    await expect(page.locator('#project-preview')).toBeHidden();
    await page.locator('.project-register h2 a').first().tap();
    await expect(page.locator('.project-resources a').first()).toBeInViewport();
    for (const link of projects[0].links) {
      await expect(page.locator('.project-resources').getByRole('link', { name: link.label, exact: true })).toHaveAttribute('href', link.url);
    }
    await page.locator('.case-hero button').tap();
    await expect(page.locator('dialog img').first()).toHaveAttribute('src', '/projects/macro-pad/' + projects[0].cover);
    await page.getByRole('button', {name:'Close', exact:true}).tap();
    await expect(page.locator('dialog')).toHaveCount(0);
  } finally { await page.close(); }
});
