import { expect, test, type Locator } from '@playwright/test';

function controlMetrics(control: Locator) {
  return control.evaluate(element => {
    const style = getComputedStyle(element);
    return { height: style.minBlockSize, width: style.minInlineSize, radius: style.borderRadius };
  });
}

test('mastheads share typography and icon actions share control geometry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about/');
  const masthead = page.locator('.page-masthead h1');
  const metric = () => masthead.evaluate(element => {
    const style = getComputedStyle(element);
    return [style.fontFamily, style.fontSize, style.fontWeight, style.color];
  });
  const heading = await metric();
  const theme = await controlMetrics(page.locator('#theme'));
  expect(await controlMetrics(page.locator('.global-trigger'))).toEqual(theme);
  for (const path of ['/projects/', '/blog/']) {
    await page.goto(path);
    expect(await metric()).toEqual(heading);
    await page.getByRole('button', { name: 'Filters' }).click();
    expect(await controlMetrics(page.getByRole('button', { name: 'Close filters' }))).toEqual(theme);
    await page.keyboard.press('Escape');
    await page.locator('.global-trigger').click();
    expect(await controlMetrics(page.getByRole('button', { name: 'Close search' }))).toEqual(theme);
  }
  await page.goto('/');
  const next=page.getByRole('button', { name: 'Next project' });
  expect(await controlMetrics(next)).toEqual(theme);
  const offset=await next.evaluate(button=>{
    const box=button.getBoundingClientRect();
    const icon=button.querySelector('svg')!.getBoundingClientRect();
    return [icon.x+icon.width/2-box.x-box.width/2,icon.y+icon.height/2-box.y-box.height/2];
  });
  for(const axis of offset) expect(Math.abs(axis)).toBeLessThan(1);
});
