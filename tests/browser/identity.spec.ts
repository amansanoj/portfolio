import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
const activity = JSON.parse(readFileSync('src/generated/activity.json', 'utf8'));

test('the mobile masthead keeps all destinations and tools reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/about/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const home = page.getByRole('link', { name: 'Aman Sanoj, home' });
  await expect(home).toHaveText('Aman Sanoj');
  await expect(home).toHaveCSS('white-space', 'nowrap');
  expect(await home.evaluate(el => getComputedStyle(el).fontFamily)).toContain('Geist');
  const header = page.getByRole('banner');
  await expect(header.getByRole('button', { name: 'Search site' })).toBeVisible();
  for (const control of await header.locator(':is(a,button):visible').all()) {
    await expect(control).toBeInViewport({ ratio: 1 });
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await nav.getByRole('link', { name: 'Blog' }).click();
  await expect(nav.locator('[aria-current]')).toHaveText('Blog');
  await expect(page.locator('.journal-footer a[href="#top"]')).toBeVisible();
});

test('contact uses a single direct email link without a redundant copy action', async ({ page }) => {
  for (const path of ['/', '/about/', '/404.html', '/projects/macro-pad/', '/blog/']) {
    await page.goto(path);
    await expect(page.getByRole('button', { name: 'Copy email' })).toHaveCount(0);
    const email = page.locator('a[href="mailto:me@amansanoj.com"]');
    await expect(email).toHaveCount(1);
    await expect(email).toBeVisible();
  }
});

test('activity stays local and ages without another build', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', r => { if (r.url().includes('api.github.com')) requests.push(r.url()); });
  const item = activity as { date: string; url: string; sha: string } | null;
  if (item) await page.clock.install({ time: new Date(Date.parse(item.date) + 7200000) });
  await page.goto('/about/');
  await expect(page.locator('.activity-profile')).toHaveAttribute('href', 'https://github.com/amansanoj');
  const commit = page.locator('.latest-commit');
  if (item) {
    await expect(commit.locator('small a')).toHaveAttribute('href', item.url);
    await expect(commit).toContainText(item.sha.slice(0, 7));
    await expect(commit.locator('time')).toHaveText('2 hours ago');
    await page.clock.fastForward(3600000);
    await expect(commit.locator('time')).toHaveText('3 hours ago');
  } else await expect(commit).toHaveCount(0);
  expect(requests).toEqual([]);
});

for (const width of [320, 1440]) for (const colorScheme of ['light', 'dark'] as const) {
  test(`activity hierarchy and wrapping at ${width}px in ${colorScheme}`, async ({ page }) => {
    test.skip(!activity, 'The build could not verify a public activity item');
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ colorScheme });
    await page.goto('/about/');
    const repo = page.locator('.activity-repository');
    const subject = page.locator('.activity-subject');
    await expect(repo).toHaveAttribute('href', 'https://github.com/' + activity.repo);
    await repo.evaluate(el => { el.firstChild!.textContent = 'organization-with-a-long-name/' + 'project'.repeat(22); });
    await subject.evaluate(el => { el.textContent = 'A long commit subject with supporting details '.repeat(12); });
    const font = (locator: typeof repo) => locator.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    expect(await font(repo)).toBeGreaterThan(await font(subject));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await subject.evaluate(el => el.clientHeight)).toBeGreaterThan(30);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`footer has a readable contact hierarchy at all widths in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [320, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto('/about/');
      await page.evaluate(() => document.fonts.ready);
      const footer = page.locator('.journal-footer');
      const email = footer.getByRole('link', { name: 'me@amansanoj.com', exact: true });
      await expect(email).toHaveAttribute('href', 'mailto:me@amansanoj.com');
      await expect(footer.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'GitHub' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'Sitemap', exact: true })).toHaveAttribute('href', '/sitemap/');
      await expect(footer.getByRole('button', { name: 'Copy email' })).toHaveCount(0);
      const sizes = await footer.evaluate(el => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        email: parseFloat(getComputedStyle(el.querySelector('.footer-name')!).fontSize),
        signature: parseFloat(getComputedStyle(el.querySelector('.signature')!).fontSize),
        controls: Array.from(el.querySelectorAll('a, button'), control => control.getBoundingClientRect().height),
      }));
      expect(sizes.overflow).toBeLessThanOrEqual(1);
      expect(sizes.email).toBeGreaterThan(sizes.signature);
      expect(Math.min(...sizes.controls)).toBeGreaterThanOrEqual(44);
      await footer.getByRole('link', { name: 'Back to top' }).click();
      await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThanOrEqual(1);
    }
    await page.goto('/');
    await expect(page.locator('.journal-footer .footer-main')).toHaveCount(1);
    await expect(page.locator('a[href="mailto:me@amansanoj.com"]')).toHaveCount(1);
  });
}

test('footer search uses the shared dialog and restores its own focus', async ({ page }) => {
 await page.goto('/about/');
 const trigger=page.getByRole('button',{name:'Search the website'});
 await trigger.click();
 const dialog=page.getByRole('dialog',{name:'Search site'});
 await expect(dialog).toBeVisible();
 await dialog.getByRole('combobox').fill('Sitemap');
 await expect(dialog.getByRole('option').first()).toHaveAttribute('href','/sitemap/');
 await page.keyboard.press('Escape');
 await expect(trigger).toBeFocused();
 await page.locator('footer').getByRole('link',{name:'Sitemap',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Sitemap',level:1})).toBeVisible();
});

test('one-row mobile masthead uses the official symbol and a stable navigation rule', async ({page}) => {
  await page.goto('/projects/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320,375,390,430,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:844});
    const header = page.locator('.journal-header');
    await expect(header.locator('.monogram')).toBeVisible({visible: width <= 640});
    await expect(header.locator('.wordmark')).toBeVisible({visible: width > 640});
    const boxes = await header.locator(':is(a,button):visible').evaluateAll(elements =>
      elements.map(el => el.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(6);
    expect(Math.max(...boxes.map(b => b.y)) - Math.min(...boxes.map(b => b.y))).toBeLessThan(2);
    expect(boxes.every((b,i) => b.height >= 44 && b.right <= width && (!i || b.left >= boxes[i-1].right - 1))).toBe(true);
    const active = header.locator('a[aria-current]');
    const geometry = await active.evaluate(el => {
      const text = document.createRange();
      text.selectNodeContents(el);
      const rule = getComputedStyle(el, '::after');
      return { width: parseFloat(rule.width), label: text.getBoundingClientRect().width,
        offset: parseFloat(rule.left), inset: text.getBoundingClientRect().left - el.getBoundingClientRect().left };
    });
    expect(geometry.width).toBeCloseTo(geometry.label, 0);
    expect(geometry.offset).toBeCloseTo(geometry.inset, 0);
    await expect(header.locator('.global-trigger kbd')).toBeVisible({visible: width > 640});
    if (width <= 640) {
      expect(boxes[4].width).toEqual(boxes[5].width);
      expect(boxes[4].width).toBe(44);
    }
  }
  await page.setViewportSize({width:375,height:844});
  await page.locator('.monogram').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.orbit')).toBeVisible();
});

test('CERT-In punctuation is readable in lists, global search and article metadata', async ({page}) => {
  await page.goto('/blog/');
  const row = page.locator('.article-index-entry').filter({hasText:'CBSE'});
  await expect(row.locator('.post-summary')).toContainText("India's");
  await expect(row.locator('time')).toHaveText('02 Jun 2026');
  await page.getByRole('searchbox').fill("CBSE's");
  await expect(row).toBeVisible();
  await page.locator('.global-trigger').click();
  await page.getByRole('combobox', { name: 'Search site' }).fill("India's CBSE's");
  const result = page.getByRole('dialog').getByRole('option').filter({hasText:'CBSE'}).first();
  await expect(result).toContainText("CBSE's");
  await result.click();
  for (const selector of ['meta[name=description]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', /India's.*CBSE's/);
  }
});

test('masthead tab order follows identity, links, theme and search', async ({page}) => {
  await page.goto('/about/');
  const header = page.getByRole('banner');
  await header.locator('.home').focus();
  for (const selector of ['a[href="/about/"]', 'a[href="/projects/"]', 'a[href="/blog/"]', '#theme', '.global-trigger']) {
    await page.keyboard.press('Tab');
    await expect(header.locator(selector)).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox', {name: 'Search site'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(header.locator('.global-trigger')).toBeFocused();
});
