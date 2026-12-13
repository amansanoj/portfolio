import { expect, test } from '@playwright/test';

const article = '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/';

test('compact contents supports keyboard jumps, fragment history and resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(article + '#section-what-went-wrong');
  const contents = page.locator('.reading-toc');
  const current = contents.locator('[aria-current="location"]');
  await expect(current).toHaveText('What Went Wrong', { ignoreCase: true });
  await expect(contents.locator('ol')).toBeHidden();
  await contents.locator('summary').evaluate(summary => summary.scrollIntoView({ behavior: 'instant' }));
  await contents.locator('summary').press('Enter');
  const next = contents.getByRole('link', { name: 'Updating the Connector' });
  await next.press('Enter');
  await expect(current).toHaveText('Updating the Connector');
  const aligned = (id: string) => expect.poll(() => page.locator(id).evaluate(heading =>
    Math.abs(heading.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))
  )).toBeLessThan(1);
  await aligned('#section-updating-the-connector');
  await page.goBack();
  await expect(current).toHaveAttribute('href', '#section-what-went-wrong');
  await aligned('#section-what-went-wrong');
  await page.goForward();
  await expect(current).toHaveText('Updating the Connector');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(contents.locator('ol')).toBeVisible();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(contents.locator('ol')).toBeHidden();
});

test('short final sections distinguish hash changes at the same scroll limit', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1800 });
  await page.goto('/blog/2026-07-02-building-clarityai/#section-evaluating-the-output');
  const current = page.locator('.reading-toc [aria-current="location"]');
  await expect(current).toHaveAttribute('href', '#section-evaluating-the-output');
  await page.locator('.reading-toc a[href="#section-sources"]').click();
  await expect(current).toHaveAttribute('href', '#section-sources');
  await page.goBack();
  await expect(current).toHaveAttribute('href', '#section-evaluating-the-output');
});

test('resizing content above the reading line updates section and progress', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(article + '#section-updating-the-connector');
  const current = page.locator('.reading-toc [aria-current="location"]');
  await expect(current).toHaveAttribute('href', '#section-updating-the-connector');
  const fraction = () => page.locator('.reading-progress').evaluate(bar => bar.getBoundingClientRect().width / innerWidth);
  await expect.poll(fraction).toBeGreaterThan(0);
  const initial = await fraction();
  await page.evaluate(() => {
    document.documentElement.style.overflowAnchor = 'none';
    const spacer = document.createElement('div');
    spacer.style.height = '140px';
    document.getElementById('section-updating-the-connector')!.before(spacer);
  });
  await expect(current).toHaveAttribute('href', '#section-what-went-wrong');
  await expect.poll(fraction).toBeLessThan(initial);
});
