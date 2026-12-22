import { chooseTheme } from './theme-preference';
import { expect, test, type Page } from '@playwright/test';

const first = 'cardputer-now-playing';
const order = [first, 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];

test.use({ colorScheme: 'dark', reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });

async function openGallery(page: Page) {
  await page.goto('/');
  // The server renders the light label. Wait for hydration before sending rapid input.
  await expect(page.locator('#theme')).toHaveAttribute('aria-label', /Theme: dark/);
  await expect(page.locator('.orbit-active')).toHaveAttribute('href', `/projects/${first}/`);
}

async function expectSettled(page: Page, slug: string) {
  const track = page.locator('.orbit-track');
  const path = `/projects/${slug}/`;
  await expect(track.locator('.orbit-active')).toHaveAttribute('href', path);
  await expect(page.locator('.orbit-controls a')).toHaveAttribute('href', path);
  await expect(track.locator('.orbit-active img')).toHaveAttribute('src', new RegExp('^' + path));
  await expect(page.locator('.orbit-track[data-moving]')).toHaveCount(0);
  const slides = await track.locator('.orbit-slide').evaluateAll(nodes =>
    nodes.map(node => ({
      slug: node.querySelector('img')!.src.split('/projects/')[1].split('/')[0],
      slot: parseFloat(getComputedStyle(node).getPropertyValue('--slot')),
    })).sort((a, b) => a.slot - b.slot)
  );
  // Off-screen slides must also retain the correct identities when wrapping.
  const center = order.indexOf(slug);
  expect(slides.map(item => item.slug)).toEqual([-2, -1, 0, 1, 2].map(offset =>
    order[(center + offset + order.length) % order.length]
  ));
  slides.forEach((slide, index) => expect(slide.slot).toBeCloseTo(index - 2, 2));
}

test('reversing rapidly across the wrap keeps one continuous spring and the latest title', async ({ page }) => {
  await openGallery(page);
  const samples = await page.locator('.orbit-gallery').evaluate(async gallery => {
    const track = gallery.querySelector('.orbit-track')!;
    const original = track.querySelector('.orbit-slide:has(.orbit-active)')!;
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    const result = [];
    for (const direction of ['Previous', 'Next', 'Next', 'Previous', 'Previous']) {
      gallery.querySelector<HTMLButtonElement>(`button[aria-label="${direction} project"]`)!.click();
      await frame();
      result.push({
        target: track.querySelector('a.orbit-active')!.getAttribute('href'),
        moving: track.hasAttribute('data-moving'),
        position: parseFloat(getComputedStyle(original).getPropertyValue('--slot')),
      });
      await frame();
    }
    return result;
  });
  expect(samples.map(s => s.target)).toEqual(['macro-pad', first, 'neon-os', first, 'macro-pad'].map(slug => `/projects/${slug}/`));
  expect(samples.some(s => s.moving && Math.abs(s.position) > 0 && Math.abs(s.position) < 1)).toBe(true);
  await expectSettled(page, 'macro-pad');
});

test('a cancelled horizontal drag does not navigate or trap subsequent input', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Native touch cancellation uses the Chromium input protocol.');
  await page.setViewportSize({ width: 390, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await openGallery(page);
  const bounds = await page.locator('.orbit-track').boundingBox();
  if (!bounds) throw new Error('Missing gallery track');
  const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
  const left = () => page.locator('.orbit-active').evaluate(link => link.getBoundingClientRect().left);
  const start = await left();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (const dx of [12, 33, 58, 95]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - dx, y }] });
  }
  await expect.poll(left).toBeLessThan(start - 10);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect(page).toHaveURL('/');
  await expectSettled(page, first);
  await page.getByRole('button', { name: 'Next project' }).click();
  await expectSettled(page, 'neon-os');
});

test('keyboard focus survives a reversal and Enter opens the logical target', async ({ page }) => {
  await openGallery(page);
  await page.locator('.orbit-active').press('ArrowLeft');
  const track = page.locator('.orbit-track');
  await expect(track).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(track).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects/neon-os/');
});

test('switching to reduced motion settles the current target and skips subsequent springs', async ({ page }) => {
  await openGallery(page);
  await page.getByRole('button', { name: 'Next project' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectSettled(page, 'neon-os');
  const animated = await page.locator('.orbit-gallery').evaluate(async gallery => {
    const track = gallery.querySelector('.orbit-track')!;
    const changes: MutationRecord[] = [];
    const observer = new MutationObserver(records => changes.push(...records));
    observer.observe(track, { attributeFilter: ['data-moving'] });
    gallery.querySelector<HTMLButtonElement>('button[aria-label="Next project"]')!.click();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    observer.disconnect();
    return changes.length;
  });
  expect(animated).toBe(0);
  await expectSettled(page, 'tether');
  await expect(page.locator('.orbit-active img')).toHaveCSS('view-transition-name', 'none');
});

test('hiding the document suspends gallery motion and showing it restores navigation', async ({ page }) => {
  await openGallery(page);
  const positions = await page.locator('.orbit-gallery').evaluate(async gallery => {
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    const track = gallery.querySelector('.orbit-track')!;
    gallery.querySelector<HTMLButtonElement>('button[aria-label="Next project"]')!.click();
    await frame();
    const moving = track.hasAttribute('data-moving');
    // Headless Chromium leaves every tab visible. Keep RAF running to detect hidden work.
    Object.defineProperties(document, {
      hidden: { value: true, configurable: true },
      visibilityState: { value: 'hidden', configurable: true },
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await frame();
    const slots = () => Array.from(track.querySelectorAll('.orbit-slide'), node => getComputedStyle(node).getPropertyValue('--slot'));
    const hidden = slots();
    await frame();
    await frame();
    const later = slots();
    Reflect.deleteProperty(document, 'hidden');
    Reflect.deleteProperty(document, 'visibilityState');
    document.dispatchEvent(new Event('visibilitychange'));
    return { moving, hidden, later };
  });
  expect(positions.moving).toBe(true);
  expect(positions.later).toEqual(positions.hidden);
  await expectSettled(page, 'neon-os');
  await page.getByRole('button', { name: 'Next project' }).click();
  await expectSettled(page, 'tether');
});

test('theme changes during motion preserve the selected project and restore its transition name', async ({ page }) => {
  await openGallery(page);
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('button[aria-label="Next project"]')!.click();
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('#theme')!.click();
      document.querySelector<HTMLButtonElement>('#theme-preferences button:nth-child(2)')!.click();
    });
  });
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await chooseTheme(page, 'Dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await expect(page.locator('html')).not.toHaveAttribute('data-magicui-theme-vt', 'active');
    await expectSettled(page, 'neon-os');
    await expect(page.locator('.orbit-active img')).toHaveCSS('view-transition-name', 'product-neon-os');
  }
});

test(`Gallery supplies the only shared photo for its case study and supports Back`, async ({ page, browserName }) => {
  // Matching CSS names alone cannot detect a skipped cross-document transition.
  if (browserName === 'chromium') await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      const transition = (event as PageRevealEvent).viewTransition;
      if (!transition) {
        document.documentElement.dataset.photoTransition = 'no-transition';
        return;
      }
      transition.ready.then(() => {
        const parts = document.getAnimations().map(animation => (animation.effect as KeyframeEffect)?.pseudoElement);
        document.documentElement.dataset.photoTransition = parts.filter(part => part?.includes('product-')).join(' ');
      }).catch(() => {
        document.documentElement.dataset.photoTransition = 'transition-error';
      });
    });
  });
  await openGallery(page);
  const path = `/projects/${first}/`;
  const link = page.locator('.orbit-active');
  await link.hover();
  const name = 'product-' + first;
  const sharedNames = () => page.locator('main *').evaluateAll(nodes =>
    nodes.map(node => getComputedStyle(node).viewTransitionName).filter(value => value.startsWith('product-'))
  );
  await expect.poll(sharedNames).toEqual([name]);
  await expect(link.locator('img')).toHaveCSS('view-transition-name', name);
  await link.click();
  await expect(page).toHaveURL(path);
  await expect(page.locator('.case-hero')).toHaveCSS('view-transition-name', name);
  await expect(page.locator('.case-hero img')).toHaveAttribute('src', new RegExp('^' + path));
  if (browserName === 'chromium') {
    for (const layer of ['old', 'new']) {
      await expect.poll(() => page.locator('html').getAttribute('data-photo-transition'))
        .toContain(`::view-transition-${layer}(${name})`);
    }
  }
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('.orbit-track')).toBeVisible();
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`shared toolbar, overlay and artwork motion in ${reducedMotion} mode`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const enabled = reducedMotion === 'no-preference';
    for (const path of ['/projects/', '/blog/']) {
      await page.goto(path);
      const filter = page.locator('.collection-filter-button');
      await expect(filter).toHaveCSS('transition-duration', enabled ? '0.15s, 0.15s, 0.15s, 0.15s' : '0s');
      await filter.click();
      await expect(page.locator('.collection-filter-panel')).toHaveCSS('animation-name', enabled ? 'arrive' : 'none');
      await page.keyboard.press('Escape');
      await page.locator('.global-trigger').click();
      await expect(page.locator('.site-search')).toHaveCSS('animation-name', enabled ? 'arrive' : 'none');
      await page.keyboard.press('Escape');
      await expect(page.locator('.global-trigger')).toBeFocused();
    }
    for (const [path, selector] of [['/', '.orbit-active'], ['/projects/?view=gallery', '.project-gallery figure']]) {
      await page.goto(path);
      const artwork = page.locator(selector).first();
      await artwork.hover();
      await expect(artwork).toHaveCSS('translate', enabled ? '0px -3px' : 'none');
    }
  });
}

test('opening the Projects directory skips the homepage snapshot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      const ready = event.viewTransition?.ready;
      if (!ready) {
        document.documentElement.dataset.directoryTransition = 'skipped';
        return;
      }
      void ready.then(
        () => { document.documentElement.dataset.directoryTransition = 'animated'; },
        () => { document.documentElement.dataset.directoryTransition = 'skipped'; },
      );
    });
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'View projects' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-directory-transition', 'skipped');
});
