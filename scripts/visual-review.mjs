// Local previews of the base and proposed production builds. Output goes
// outside the checkout. Keep native video and full-resolution captures.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve(process.argv[2] || '../review');
await mkdir(directory, { recursive: true });
const pages = {
  Home: '/', About: '/about/', Projects: '/projects/', 'Case study': '/projects/macro-pad/',
  Blog: '/blog/', Reading: '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/',
  '404': '/404.html',
};
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
const sections = [];
const phone = { width: 390, height: 844 };
try {
  for (const width of [1280, 390, 768]) {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({ colorScheme, reducedMotion: 'reduce', isMobile: width === 390,
        hasTouch: width === 390, viewport: width === 390 ? phone : { width, height: 900 } });
      for (const [name, path] of Object.entries(pages)) {
        const key = name + '-' + width + '-' + colorScheme;
        const images = [];
        for (const [version, port] of [['Before', 4301], ['After', 4303]]) {
          await page.goto('http://127.0.0.1:' + port + path);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode(); }));
          });
          const file = key + '-' + version + '.jpg';
          // A fixed viewport blur would otherwise bisect a full-page capture.
          await page.screenshot({ path: resolve(directory, file), fullPage: true, quality: 90,
            style: '.bottom-blur {visibility:hidden}' });
          images.push('<a href="' + file + '">' + version + '<img loading="lazy" src="' + file + '"></a>');
        }
        sections.push('<details><summary>' + name + ' · ' + width + ' · ' + colorScheme +
          '</summary><div>' + images.join('') + '</div></details>');
      }
      await page.close();
    }
  }
  const page = await browser.newPage({ viewport: phone, hasTouch: true, isMobile: true, colorScheme: 'dark',
    recordVideo: { dir: directory, size: phone } });
  await page.goto('http://127.0.0.1:4303/');
  const pause = () => page.waitForTimeout(900);
  await pause();
  await page.locator('header a[href="/about/"]').tap();
  await page.locator('.activity').waitFor();
  await pause();
  await page.locator('.workbench-selector button').nth(1).tap();
  await pause();
  await page.locator('.global-trigger').tap();
  await page.getByRole('combobox').fill('security');
  await page.locator('[role=option]').first().waitFor();
  await pause();
  await page.screenshot({ path: resolve(directory, 'search.jpg') });
  await page.getByRole('button', { name: 'Close search' }).tap();
  await page.locator('header a[href="/blog/"]').tap();
  await page.locator('.article-index').waitFor();
  await pause();
  const video = page.video();
  await page.close();
  await video.saveAs(resolve(directory, 'mobile.webm'));
  await video.delete();
} finally {
  await browser.close();
}
await writeFile(resolve(directory, 'index.html'), `<!doctype html><meta charset="utf-8">
<title>Aman Sanoj · Visual review</title><style>
body{font:16px/1.6 system-ui;margin:3vw;color:#25304a}summary{cursor:pointer;padding:10px;border-top:1px solid #ddd}
div{display:grid;grid-template-columns:1fr 1fr;gap:1rem}img{width:100%;display:block}video{max-height:65vh}
</style><h1>Aman Sanoj · Visual review</h1><video controls src="mobile.webm"></video>
<p>Before and after · Open either image for full size. Fixed bottom blur hidden for full-page captures.</p>
${sections.join('\n')}`);
