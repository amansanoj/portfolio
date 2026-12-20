import { test, expect, type Page } from '@playwright/test';

async function metadata(page: Page) {
  return page.evaluate(() => {
    const tags = document.head.querySelectorAll(
      'title, link[rel=canonical], meta[name=description], meta[name^="twitter:"], meta[property^="og:"], script[type="application/ld+json"]'
    );
    return Array.from(tags, tag => tag.outerHTML);
  });
}

test('navigation, filters and history preserve prerendered metadata', async ({ page, browser }) => {
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  try {
    async function check(path: string) {
      await expect(page).toHaveURL(url => url.pathname === path);
      await staticPage.goto(new URL(path, page.url()).href);
      expect(await metadata(page)).toEqual(await metadata(staticPage));
    }
    await page.goto('/');
    await check('/');
    await page.locator('header a[href="/projects/"]').click();
    await check('/projects/');
    await page.getByRole('searchbox').fill('Macro');
    await expect(page).toHaveURL(url => url.search.length > 0);
    await check('/projects/');
    await page.locator('main h2 a[href="/projects/macro-pad/"]').first().click();
    await check('/projects/macro-pad/');
    await page.goBack();
    await check('/projects/');
    await page.locator('header a[href="/blog/"]').click();
    await check('/blog/');
    const article=page.locator('main h2 a').first();
    const path=await article.getAttribute('href');
    await article.click();
    await check(path!);
  } finally {
    await staticPage.close();
  }
});

test('tab monogram follows the system independently of the page theme', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('theme','dark'));
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/about/');
  const icon=page.locator('head link[rel="icon"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveAttribute('href','/assets/favicon-light.svg');
  await page.emulateMedia({colorScheme:'dark'});
  await expect(icon).toHaveAttribute('href','/assets/favicon-dark.svg');
  await page.emulateMedia({colorScheme:'light'});
  await expect(icon).toHaveAttribute('href','/assets/favicon-light.svg');
});
