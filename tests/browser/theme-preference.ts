import type { Page } from '@playwright/test';

export async function chooseTheme(page: Page, preference: string) {
  await page.locator('#theme').click();
  await page.locator('#theme-preferences').getByRole('button', { name: preference, exact: true }).click();
}
