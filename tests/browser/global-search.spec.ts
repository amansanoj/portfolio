import { expect, test } from '@playwright/test';

test('global search ranks results, preserves collection filters and restores focus', async ({ page }) => {
  await page.goto('/projects/?q=ESP32');
  const local = page.getByRole('searchbox', { name: 'Search projects' });
  await expect(local).toHaveValue('ESP32');
  await local.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search site' });
  const input = dialog.getByRole('combobox');
  const hits = dialog.getByRole('option');
  await expect(input).toBeFocused();
  await expect(hits).toHaveCount(4);
  await input.fill('GardenX');
  await expect(hits.first()).toHaveAttribute('href', '/projects/gardenx/');
  await input.fill('Cloudflare Tunnel');
  await expect(hits.first()).toContainText('eMudhra');
  await input.fill('CBSE PVR');
  await expect(hits.first()).toContainText('Reporting a CBSE Authorization Vulnerability');
  await input.fill('not-a-real-match');
  await expect(dialog.getByRole('status')).toContainText('No matches');
  await input.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(local).toBeFocused();
  await expect(local).toHaveValue('ESP32');
  await page.keyboard.press('Meta+k');
  await expect(input).toHaveValue('');
  await input.press('ArrowUp');
  await expect(hits.last()).toHaveAttribute('aria-selected', 'true');
  await input.press('ArrowDown');
  await input.press('ArrowDown');
  await expect(hits.nth(1)).toHaveAttribute('aria-selected', 'true');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/about\/$/);
});

test.describe('touch search', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: 'reduce' });
  test('works at 320px and opens a matching technology result', async ({ page }) => {
    await page.goto('/blog/');
    const trigger = page.getByRole('button', { name: 'Search site' });
    await trigger.tap();
    const dialog = page.getByRole('dialog', { name: 'Search site' });
    await dialog.getByRole('button', { name: 'Close search' }).tap();
    await expect(trigger).toBeFocused();
    await trigger.tap();
    await dialog.getByRole('combobox').fill('ESP32 AppKit');
    await expect(dialog.getByRole('option')).toHaveCount(1);
    expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await dialog.getByRole('option').tap();
    await expect(page).toHaveURL(/\/projects\/macro-pad\/$/);
  });
});
