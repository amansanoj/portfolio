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

test('the gallery leads to the complete directory without a duplicate index', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.build-entry')).toHaveCount(0);
  await page.getByRole('link', { name: 'View projects' }).press('Enter');
  await expect(page).toHaveURL(/\/projects\/$/);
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
    await expect(page.locator('.orbit-slide')).toHaveCount(5);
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
    await page.locator('.orbit-active').click();
    await expect(page).toHaveURL(/\/projects\/cardputer-now-playing\/$/);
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
    for (const name of [/GitHub/i, /LinkedIn/i, /View projects/i]) {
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

test('a touch swipe advances the gallery while a vertical gesture scrolls the page', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Pause technology strip' })).toBeAttached();
    const active = page.locator('.orbit-active');
    // Use native events so Chromium, not the test, arbitrates pan-y and pointer cancellation.
    const session = await context.newCDPSession(page);
    async function swipe(dx: number, dy: number) {
      const box = await active.boundingBox();
      if (!box) throw new Error('Missing gallery image');
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let step = 1; step <= 8; step++) {
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove', touchPoints: [{ x: x + dx * step / 8, y: y + dy * step / 8 }],
        });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await swipe(-125, 8);
    await expect(active).toHaveAttribute('href', '/projects/neon-os/');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await active.click({ trial: true });
    await swipe(15, -150);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(40);
    await expect(active).toHaveAttribute('href', '/projects/neon-os/');
    await expect(page).toHaveURL('/');
  } finally {
    await context.close();
  }
});

test('each centered photo and its controls fit, including after a full forward wrap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const track = page.locator('.orbit-track');
  const photo = track.locator('.orbit-active img');
  const controls = page.locator('.orbit-controls');
  const slugs = ['cardputer-now-playing', 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];
  for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    for (const slug of slugs) {
      await expect(controls.locator('a')).toHaveAttribute('href', '/projects/' + slug + '/');
      await expect(photo).toHaveAttribute('src', new RegExp('/projects/' + slug + '/'));
      await photo.evaluate((img: HTMLImageElement) => img.decode());
      await expect(photo).toBeInViewport({ ratio: 0.99 });
      await expect(controls).toBeInViewport({ ratio: 0.99 });
      const rect = await photo.boundingBox();
      if (!rect) throw new Error('Missing active image for ' + slug);
      expect(Math.abs(rect.x + rect.width / 2 - width / 2)).toBeLessThan(1);
      expect(Math.abs(rect.height - rect.width * 3 / 4)).toBeLessThan(1);
      await track.press('ArrowRight');
    }
    await expect(track.locator('.orbit-active')).toHaveAttribute('href', '/projects/cardputer-now-playing/');
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`homepage headings and email fit at compact and wide sizes in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    const email = page.locator('#contact a[href="mailto:me@amansanoj.com"]');
    await expect(email).toContainText('me@amansanoj.com');
    for (const width of [320, 375, 390, 700, 701, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.evaluate(() => document.fonts.ready);
      // The shell clips overflow, so checking document.scrollWidth alone misses cut-off text.
      const clipped = await page.locator('main :is(h1,h2,h3), #contact a').evaluateAll(nodes =>
        nodes.filter(node => {
          const range = document.createRange();
          range.selectNodeContents(node);
          const box = node.getBoundingClientRect();
          return [...range.getClientRects()].some(rect =>
            rect.width > 0 && (rect.left < Math.max(0, box.left) - 1 || rect.right > Math.min(innerWidth, box.right) + 1)
          );
        }).map(node => node.textContent)
      );
      expect(clipped, `Clipped at ${width}px`).toEqual([]);
      await expect(email).toBeVisible();
      const lines = await email.evaluate(node => {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const tops = new Set<number>();
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          if (!text.textContent?.trim() || text.parentElement?.closest('svg')) continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          for (const rect of range.getClientRects()) tops.add(Math.round(rect.top));
        }
        return tops.size;
      });
      expect(lines, `Email wrapped at ${width}px`).toBe(1);
    }
    await email.click({ trial: true });
    await email.focus();
    await expect(email).toBeFocused();
  });
}

test('Home and End move to the gallery boundaries and announce the position', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const track = page.locator('.orbit-track');
  await track.press('End');
  await expect(page.locator('.orbit-count')).toHaveText('05 / 05');
  await expect(page.locator('.orbit-active')).toHaveAttribute('href', '/projects/macro-pad/');
  await track.press('Home');
  await expect(page.locator('.orbit-count')).toHaveText('01 / 05');
  await expect(track).toBeFocused();
});

test('technology strip loads distinct local marks and keeps related tools together', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const list = page.getByRole('list', { name: 'Languages and tools' });
  const marks = list.getByRole('img');
  const names = await marks.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
  expect(new Set(names).size).toBe(names.length);
  expect(names.join('|')).toContain('Swift|Xcode');
  expect(names.join('|')).toContain('Dart|Flutter|Android Studio');
  expect(names).toEqual(expect.arrayContaining(['C++', 'TypeScript', 'Python', 'Java (OpenJDK)', 'SQL (PostgreSQL)']));
  await expect.poll(() => list.locator('use').evaluateAll(uses => uses.filter(use =>
    use.getAttribute('href')?.startsWith('/assets/technologies.svg?') &&
    (use as SVGUseElement).getBBox().width > 0).length)).toBe(names.length);
});
