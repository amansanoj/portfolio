import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
const activity = JSON.parse(readFileSync('src/generated/activity.json', 'utf8'));

test('the mobile masthead keeps all destinations and tools reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/about/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('button', { name: 'Search site' })).toBeVisible();
  for (const control of await nav.locator('a, button').all()) {
    await expect(control).toBeInViewport({ ratio: 1 });
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await nav.getByRole('link', { name: 'Blog' }).click();
  await expect(nav.locator('[aria-current]')).toHaveText('Blog');
  await expect(page.locator('.journal-footer a[href="#top"]')).toBeVisible();
});

test('the contact action copies the same address as the email link', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (s: string) => { document.body.dataset.copied = s; } },
  }));
  for (const path of ['/', '/about/', '/404.html']) {
    await page.goto(path);
    const button = page.getByRole('button', { name: 'Copy email' });
    await button.press('Enter');
    await expect(button).toContainText('Copied');
    await expect(page.locator('body')).toHaveAttribute('data-copied', 'me@amansanoj.com');
    await expect(page.locator('a[href="mailto:me@amansanoj.com"]')).toBeVisible();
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
