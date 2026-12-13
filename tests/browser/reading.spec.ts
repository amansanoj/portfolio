import { expect, test } from '@playwright/test';

const article = '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/';

test('a keyboard jump updates the reading position and survives reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(article);
  const contents = page.getByRole('navigation', { name: 'On this page' });
  const second = contents.getByRole('link', { name: 'Updating the connector' });
  const progress = page.locator('.reading-progress');
  const fraction = () => progress.evaluate(bar => bar.getBoundingClientRect().width / innerWidth);
  await expect.poll(fraction).toBe(0);
  await second.press('Enter');
  await expect(page).toHaveURL(/#section-updating-the-connector$/);
  await expect(second).toHaveAttribute('aria-current', 'location');
  await expect.poll(fraction).toBeGreaterThan(0);
  await page.reload();
  await expect(second).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#section-updating-the-connector')).toBeInViewport();
  await expect(page.locator('h3 .heading-anchor').first()).toHaveAttribute('href', '#section-docker-compose');
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(contents.getByText('Sources')).toHaveAttribute('aria-current', 'location');
  await expect.poll(fraction).toBeCloseTo(1);
});

test('a short post keeps stable links without a contents rail or progress bar', async ({ page }) => {
  await page.goto('/blog/2025-06-07-building-gardenx-for-a-school-farm/');
  await expect(page.locator('.reading-toc, .reading-progress')).toHaveCount(0);
  await expect(page.locator('.post-body h2 .heading-anchor').first()).toHaveAttribute('href', '#section-the-ordering-flow-we-expected');
});

test('related reading shares metadata and excludes adjacent articles', async ({ page }) => {
  await page.goto(article);
  const related = page.getByRole('navigation', { name: 'Related reading' });
  await expect(related.getByRole('link')).toHaveCount(1);
  await expect(related.getByRole('link')).toHaveAttribute('href', '/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/');
  await page.goto('/blog/2025-06-07-building-gardenx-for-a-school-farm/');
  const gardenRelated = page.getByRole('navigation', { name: 'Related reading' });
  await expect(gardenRelated.getByRole('link')).toHaveCount(1);
  await expect(gardenRelated.getByRole('link')).toHaveAttribute('href', '/blog/2026-07-02-building-clarityai/');
});

test.describe('Static code', () => {
  test.use({ javaScriptEnabled: false });
  test('shell highlighting is prerendered and preserves command text', async ({ page }) => {
    await page.goto(article);
    const block = page.locator('.journal-code').first();
    await expect(block.locator('.shell-command')).toHaveText('cloudflared');
    await expect(block.locator('.shell-option')).toHaveText('--version');
    await expect(block.locator('pre')).toHaveText('cloudflared --version');
    await expect(block.locator('.journal-code-tools')).toContainText('Bash');
  });
});

test('sharing uses the page URL without fragments for both reading routes', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (url: string) => { document.body.dataset.copied = url; },
    } });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (data: ShareData) => {
      document.body.dataset.shared = data.url;
    } });
  });
  for (const path of [article, '/projects/macro-pad/']) {
    await page.goto(path + '#top');
    const url = new URL(path, page.url()).href;
    await page.getByRole('button', { name: 'Share', exact: true }).click();
    await expect(page.locator('body')).toHaveAttribute('data-shared', url);
    const copy = page.getByRole('button', { name: 'Copy link', exact: true });
    await copy.press('Enter');
    await expect(copy).toContainText('Copied');
    await expect(page.locator('body')).toHaveAttribute('data-copied', url);
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`disclosure timeline keeps dates readable at narrow widths in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [320, 375, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/');
      await page.evaluate(() => document.fonts.ready);
      const region = page.getByRole('region', { name: 'Article table' });
      const table = region.getByRole('table');
      await expect(table.getByRole('columnheader', { name: 'Date' })).toBeVisible();
      await expect(table.locator('tbody tr')).toHaveCount(8);
      const metrics = await region.evaluate(element => {
        const cells = Array.from(element.querySelectorAll('tr > :first-child'));
        const wordSplits = cells.flatMap(cell => {
          const text = cell.firstChild;
          if (!text || text.nodeType !== Node.TEXT_NODE) return [];
          return Array.from((text.textContent || '').matchAll(/\S+/g), match => {
            const range = document.createRange();
            range.setStart(text, match.index!);
            range.setEnd(text, match.index! + match[0].length);
            return range.getClientRects().length > 1 ? match[0] : '';
          }).filter(Boolean);
        });
        return {
          wordSplits,
          overflow: document.documentElement.scrollWidth - innerWidth,
          tableOverflow: element.scrollWidth - element.clientWidth,
          columnWidth: cells[0].getBoundingClientRect().width,
        };
      });
      expect(metrics.wordSplits).toEqual([]);
      expect(metrics.overflow).toBeLessThanOrEqual(1);
      expect(metrics.tableOverflow).toBeLessThanOrEqual(1);
      expect(metrics.columnWidth).toBeGreaterThan(60);
    }
  });
}
