import { test, expect } from '@playwright/test';

test.use({
  reducedMotion: 'reduce',
  launchOptions: async ({ launchOptions, browserName }, use) => {
    await use(browserName === 'chromium'
      ? { ...launchOptions, ignoreDefaultArgs: ['--hide-scrollbars'] }
      : launchOptions);
  },
});
for (const modal of ['search', 'viewer']) {
  test(modal + ' preserves the viewport and restores scrolling', async ({ page }) => {
    await page.goto('/projects/macro-pad/');
    await page.evaluate(() => document.fonts.ready);
    const opener = page.locator('.case-hero button').first();
    await opener.focus();
    await page.evaluate(() => scrollTo({top: 90, behavior:'instant'}));
    const bounds = () => page.evaluate(() => ({
      y: scrollY,
      boxes: ['header','main','footer'].map(selector => {
        const {x,y,width,height} = document.querySelector(selector)!.getBoundingClientRect();
        return {x,y,width,height};
      }),
    }));
    const before = await bounds();
    expect(before.y).toBeGreaterThan(0);
    await page.keyboard.press(modal === 'search' ? 'Control+k' : 'Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.move(2,2);
    await page.mouse.wheel(0, 350);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await bounds()).toEqual(before);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(opener).toBeFocused();
    expect(await bounds()).toEqual(before);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before.y);
  });
}

test('footer fills spare space and stays below long content', async ({page}) => {
  for (const width of [320,390,820,1440]) {
    await page.setViewportSize({width,height:1000});
    for (const path of ['/404.html','/projects/?q=no-such-project','/blog/','/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      if (path.includes('?')) await expect(page.getByRole('searchbox')).toHaveValue('no-such-project');
      await expect(page.locator('.home')).toHaveText('Aman Sanoj');
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        footer: document.querySelector('footer')!.getBoundingClientRect().toJSON(),
        content: document.querySelector('main > :first-child')!.getBoundingClientRect().bottom,
      }));
      expect(metrics.overflow).toBe(false);
      expect(metrics.footer.top).toBeGreaterThanOrEqual(metrics.content - 1);
      if (path === '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/') expect(metrics.footer.top).toBeGreaterThan(1000);
      else if (path !== '/blog/' || metrics.footer.top < 1000) expect(metrics.footer.bottom).toBeGreaterThanOrEqual(999);
    }
  }
});

test('selection uses no stripes and focus stays visible', async ({page}) => {
  await page.goto('/projects/');
  for (const target of ['.collection-views', '.project-register']) {
    expect(await page.locator(target).evaluate(el => getComputedStyle(el,'::before').boxShadow)).toBe('none');
  }
  await page.keyboard.press('Control+k');
  await expect(page.locator('[aria-selected=true]')).toHaveCSS('box-shadow','none');
  await expect(page.getByRole('combobox',{name:'Search site'})).toBeFocused();
});

test('failed clipboard writes expose the exact selectable value', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await page.goto('/projects/macro-pad/');
  for (const kind of ['link','email']) {
    const button = page.getByRole('button',{name:'Copy '+kind,exact:true});
    await button.press('Enter');
    const field = page.locator('.manual-copy');
    await expect(field).toBeFocused();
    expect(await field.evaluate((el:HTMLInputElement) => el.value.slice(el.selectionStart!, el.selectionEnd!)))
      .toBe(kind === 'email' ? 'me@amansanoj.com' : page.url());
    await field.press('Escape');
    await expect(button).toBeFocused();
  }
});

test('masthead tools reflow with enlarged text', async ({page}) => {
  await page.goto('/about/');
  await page.addStyleTag({content:'html { font-size: 200% !important; }'});
  for (const width of [320,390,640]) {
    await page.setViewportSize({width,height:800});
    await page.evaluate(() => document.fonts.ready);
    for (const control of await page.locator('header :is(a,button)').all()) {
      await expect(control).toBeInViewport({ratio:1});
    }
  }
});
