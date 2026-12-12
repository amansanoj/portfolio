import { expect, test } from '@playwright/test';

test('code can be copied using the keyboard', async ({ browser }) => {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/blog/2026-07-11-transferring-files-to-an-iphone-with-vlc/');
    const example = page.locator('.journal-code').first();
    const copy = example.getByRole('button', { name: 'Copy code' });
    await copy.focus();
    await page.keyboard.press('Enter');
    await expect(example.getByRole('status')).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await example.locator('pre').textContent());
  } finally {
    await context.close();
  }
});
