import { chooseTheme } from './theme-preference';
import { test,expect, type Page } from '@playwright/test';
import posts from '../../src/generated/posts.json' with { type: 'json' };
import projects from '../../src/generated/projects.json' with { type: 'json' };

function capturePageErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  return errors;
}

for(const width of [390,1440])test(`theme, hydration, dialog, blog and 404 at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const errors=capturePageErrors(page);
 await page.goto('/');await expect(page.getByRole('heading',{name:'Aman Sanoj',exact:true})).toBeVisible();
 for(const mode of ['dark','light','dark']){await chooseTheme(page, mode === 'dark' ? 'Dark' : 'Light');await expect(page.locator('html')).toHaveAttribute('data-theme',mode);await expect(page.locator('html')).not.toHaveAttribute('data-magicui-theme-vt','active');}
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.goto('/projects/macro-pad/');
 await page.getByRole('button',{name:/Enlarge image/}).first().click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await dialog.locator('img').first().evaluate(async(image:HTMLImageElement)=>image.decode());const lens=dialog.getByRole('region',{name:/Magnify:/});await lens.hover();await expect(lens.locator('img')).toHaveCount(2);await lens.focus();await page.keyboard.press('ArrowRight');await expect(lens.locator('[style*="scale(1.3)"]')).toHaveCount(1);await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 await page.goto('/blog/');const links=page.locator('main h2 a');expect(await links.count()).toBeGreaterThan(0);await links.first().click();await expect(page.locator('.post-body')).toBeVisible();await expect(page.locator('.reading-progress')).toHaveCount(1);
 // Changing the motion preference during a cross-document navigation revokes
 // the opt-in and makes Chromium abort the transition before its first frame.
 await page.evaluate(() => document.activeViewTransition?.finished);
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await expect(page.locator('.rough-annotation').first()).toBeAttached();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 await page.goto('/404.html');await expect(page.getByRole('heading',{name:'Page Not Found'})).toBeVisible();await expect(page.locator('#main').getByRole('link',{name:'Home',exact:true})).toHaveAttribute('href','/');
 expect(errors).toEqual([]);
});

test('highlights stay attached through pointer movement, scrolling and reflow',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/blog/');await page.locator('main h2 a').first().click();
 await page.evaluate(()=>document.fonts.ready);
 const strong=page.locator('.post-body .highlight-host strong').first();
 await strong.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
 await expect(page.locator('.rough-annotation path').first()).toBeAttached();
 await page.waitForTimeout(700);
 const alignment=()=>strong.evaluate(element=>{
  const text=element.getBoundingClientRect();
  const marker=element.closest('.highlight-host')!.querySelector('path')!.getBoundingClientRect();
  return {dx:marker.x-text.x,dy:marker.y-text.y,width:marker.width,height:marker.height};
 });
 const baseline=await alignment();expect(Math.abs(baseline.dx)).toBeLessThan(15);expect(Math.abs(baseline.dy)).toBeLessThan(20);
 const text=await strong.boundingBox();
 for(const point of [{x:text!.x+text!.width,y:text!.y+10},{x:text!.x-50,y:text!.y+20},{x:10,y:10}]){
  await page.mouse.move(point.x,point.y);await page.waitForTimeout(250);
  const current=await alignment();expect(Math.abs(current.dx-baseline.dx)).toBeLessThan(2);expect(Math.abs(current.dy-baseline.dy)).toBeLessThan(2);
 }
 await page.evaluate(()=>scrollBy({top:100,behavior:'instant'}));await page.waitForTimeout(200);
 const scrolled=await alignment();expect(Math.abs(scrolled.dy-baseline.dy)).toBeLessThan(2);
 await page.setViewportSize({width:390,height:900});await strong.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(700);
 const resized=await alignment();expect(Math.abs(resized.dx)).toBeLessThan(15);expect(Math.abs(resized.dy)).toBeLessThan(20);
});

test('theme defaults to the system, offers system, light and dark and respects reduced motion',async({page})=>{
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.theme-dark')).toBeVisible();await expect(page.locator('html')).toHaveAttribute('data-theme-preference','system');
 await page.emulateMedia({colorScheme:'light'});await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await chooseTheme(page, 'Dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('html')).not.toHaveAttribute('data-magicui-theme-vt','active');
 await page.emulateMedia({colorScheme:'dark'});await page.emulateMedia({colorScheme:'light'});await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true}));
 await chooseTheme(page, 'Light');await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(page.locator('.theme-light')).toBeVisible();
 await expect(page.locator('html')).not.toHaveAttribute('data-magicui-theme-vt','active');
});

test('bottom blur remains unchanged while the theme wipe is in flight',async({page})=>{
 await page.setViewportSize({width:1000,height:800});
 await page.addInitScript(()=>{
  const animate=Element.prototype.animate;
  Element.prototype.animate=function(keyframes,options){
   const themeWipe=typeof options==='object'&&options?.pseudoElement==='::view-transition-new(root)';
   const animation=animate.call(this,keyframes,themeWipe?{...options,duration:10000}:options);
   if(themeWipe){animation.pause();animation.currentTime=80;}
   return animation;
  };
 });
 await page.goto('/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/');
 await page.evaluate(()=>document.fonts.ready);
 await page.locator('main img').first().evaluate((image:HTMLImageElement)=>image.decode());
 await expect(page.locator('.bottom-blur')).toHaveClass(/is-visible/);
 const clip={x:0,y:744,width:1000,height:56};
 const before=await page.screenshot({clip});
 // Pointer selection leaves the reading blur visible during the wipe.
 await chooseTheme(page, 'Dark');
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement,'::view-transition-group(theme-edge-blur-7)').backdropFilter)).toBe('blur(8px)');
 // Let the named backdrop layers reach the compositor while the wipe stays paused.
 await page.waitForTimeout(100);
 const during=await page.screenshot({clip});
 const {default:sharp}=await import('sharp');
 expect((await sharp(before).raw().toBuffer()).equals(await sharp(during).raw().toBuffer())).toBe(true);
 await page.evaluate(()=>document.getAnimations().forEach(animation=>animation.finish()));
 await expect(page.locator('html')).not.toHaveAttribute('data-magicui-theme-vt','active');
 await expect(page.locator('[style*="view-transition-name: theme-edge-blur"]')).toHaveCount(0);
});

test('bottom blur fades continuously toward the footer and reverses on scroll up',async({page})=>{
 await page.setViewportSize({width:1000,height:800});await page.goto('/projects/macro-pad/');
 await expect(page.locator('.bottom-blur')).toHaveClass(/is-visible/);
 await page.evaluate(()=>document.fonts.ready);
 const strength=()=>page.locator('.bottom-blur > div').first().evaluate(element=>Number(getComputedStyle(element).opacity));
 const scrollToFraction=async(fraction:number)=>{
  await page.evaluate(fraction=>{const footer=document.querySelector('footer')!;const rect=footer.getBoundingClientRect();const distance=Math.min(300,rect.height+100);const target=innerHeight-rect.height+distance*fraction;scrollTo({top:scrollY+rect.top-target,behavior:'instant'});},fraction);
  await page.waitForTimeout(80);
  return strength();
 };
 const values=[];for(const fraction of [1,.75,.5,.25,0])values.push(await scrollToFraction(fraction));
 expect(values[0]).toBeCloseTo(1,1);expect(values[4]).toBeCloseTo(0,1);
 for(let i=1;i<values.length;i++)expect(values[i]).toBeLessThan(values[i-1]);
 for(const [index,fraction] of [0,.25,.5,.75,1].entries())expect(await scrollToFraction(fraction)).toBeCloseTo(values[4-index],1);
 await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(80);expect(await strength()).toBe(0);
});

test('thumbnail opens the original image without a lens on mobile',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage();
 await page.goto('http://127.0.0.1:4173/blog/');await page.locator('.post-cover-link').first().tap();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('region',{name:/Magnify:/})).toHaveCount(0);
 await expect(dialog.locator('img')).toHaveCount(1);
 await expect(dialog.locator('img')).toHaveAttribute('src',/\/cover\.(jpg|png|webp)$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 await expect(page.locator('.magnify-pointer')).toHaveCount(0);
 await page.getByRole('button',{name:'Close',exact:true}).tap();await expect(dialog).toHaveCount(0);await context.close();
});

test('only the dialog Lens magnifies images, with no legacy click zoom or hint',async({page})=>{
 await page.goto('/projects/macro-pad/');const trigger=page.locator('.image-view-trigger').first();
 await trigger.hover();await expect(page.getByRole('region',{name:/Magnify:/})).toHaveCount(0);
 expect(await trigger.evaluate(e=>getComputedStyle(e).cursor)).toBe('zoom-in');await expect(page.locator('.magnify-pointer')).toHaveCount(0);
 await trigger.click();const dialog=page.getByRole('dialog');
 const lens=dialog.getByRole('region',{name:/Magnify:/});await expect(lens).toBeVisible();
 await expect(dialog.locator('.viewer-zoom,.viewer-help')).toHaveCount(0);
 await expect(dialog.getByText('Hover to magnify, drag on touch screens, or focus the image and use arrow keys.')).toHaveCount(0);
 const base=lens.locator('img').first();await base.evaluate(async(image:HTMLImageElement)=>image.decode());
 const before=await base.boundingBox();await lens.click();const after=await base.boundingBox();
 expect(after!.width).toBeCloseTo(before!.width,0);expect(after!.height).toBeCloseTo(before!.height,0);
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
});

test('native cursors remain in both themes with zoom-in only on image triggers',async({page})=>{
 for(const theme of ['light','dark']){
  await page.goto('/projects/macro-pad/');await page.evaluate(theme=>localStorage.setItem('theme',theme),theme);await page.reload();
  expect(await page.locator('html').evaluate(e=>getComputedStyle(e).cursor)).toBe('auto');
  expect(await page.locator('#theme').evaluate(e=>getComputedStyle(e).cursor)).toBe('pointer');
  expect(await page.locator('.image-view-trigger').first().evaluate(e=>getComputedStyle(e).cursor)).toBe('zoom-in');
  await expect(page.locator('.magnify-pointer')).toHaveCount(0);
 }
});

test('directories use responsive 4:3 previews only where original artwork exists', async ({ page }) => {
  for (const path of ['/blog/', '/projects/']) {
    await page.goto(path);
    if (path === '/projects/') await page.getByRole('button', { name: /gallery/i }).click();
    const catalog = path === '/projects/' ? projects : posts;
    const entries = page.locator('.post-entry:visible');
    const count = await entries.count();
    expect(count).toBeGreaterThan(1);

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const entry of await entries.all()) {
        const image = entry.locator('img').first();
        const href = await entry.locator('h2 a').getAttribute('href');
        const record = catalog.find(item => href === path + item.slug + '/');
        expect(record, href || 'Missing directory link').toBeDefined();
        if (!record!.media) {
          await expect(image).toHaveCount(0);
          continue;
        }
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((element: HTMLImageElement) => element.decode());
        await expect(image).toHaveAttribute('srcset', /\d+w/);
        await expect(image).toHaveAttribute('sizes', /.+/);
        await expect(image).toHaveAttribute('loading', 'eager');
        expect(await image.evaluate((element: HTMLImageElement) => element.currentSrc)).toMatch(/\/preview-\d+\.webp$/);
        const { imageBackground, buttonBackground, frameBackground, matte } = await image.evaluate(element => {
          const probe = document.createElement('span');
          probe.style.backgroundColor = 'var(--primary-surface)';
          document.body.append(probe);
          const matte = getComputedStyle(probe).backgroundColor;
          probe.remove();
          const background = (node: Element | null) => node && getComputedStyle(node).backgroundColor;
          return {
            imageBackground: background(element),
            buttonBackground: background(element.closest('button')),
            frameBackground: background(element.closest('figure')),
            matte,
          };
        });
        expect(imageBackground).toBe('rgba(0, 0, 0, 0)');
        expect(buttonBackground).toBe('rgba(0, 0, 0, 0)');
        expect(frameBackground).toBe(matte);
        const metrics = await image.evaluate((element: HTMLImageElement) => {
          const box = element.getBoundingClientRect();
          return [[element.naturalWidth, element.naturalHeight], [box.width, box.height]];
        });
        for (const [w, h] of metrics) expect(Math.abs(h - w * 3 / 4)).toBeLessThanOrEqual(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    }

  }
});

test('focusing an image-free project exposes its description and Enter opens the case study', async ({ page }) => {
  const project = projects.find(entry => !entry.media);
  if (!project) throw new Error('An image-free project is required for this regression');
  await page.goto('/projects/');
  const link = page.getByRole('heading', { level: 2, name: project.title, exact: true }).getByRole('link');
  await link.focus();
  const preview = page.locator('.project-inspector-preview');
  await expect(preview).toContainText(project.description);
  await expect(preview.locator('img')).toHaveCount(0);
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp('/projects/' + project.slug + '/$'));
  await expect(page.locator('.case-hero')).toHaveCount(0);
});

for(const width of [320,390,768,1440])test(`project directory and detail pages work at ${width}px`,async({page})=>{
 const errors=capturePageErrors(page);
 const slugs=projects.map(project=>project.slug);
  await page.setViewportSize({width,height:900});
  await page.goto('/projects/');
  await expect(page.locator('h1')).toHaveText('Projects');
  await expect(page.locator('main h2 a')).toHaveCount(slugs.length);
  await expect(page.locator('header nav a[href="/projects/"]')).toHaveAttribute('aria-current','page');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  for(const slug of slugs){
   await page.goto(`/projects/${slug}/`);
   await expect(page.locator('.project-body')).toBeVisible();
   await expect(page.locator('.project-resources a').first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
   if (slug === 'tether') {
    const emphasis=page.locator('.project-body .highlight-host strong');
    await expect(emphasis).toHaveText('A correction threshold doesn’t measure synchronization.');
    await emphasis.scrollIntoViewIfNeeded();
    const marker=page.locator('.rough-annotation').first();
    await expect(marker).toBeAttached();
    const markerWidth=await marker.evaluate(element=>element.getBoundingClientRect().width);
    expect(markerWidth).toBeGreaterThan(0);
    expect(markerWidth).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
   }
  }
 await page.goto('/projects/macro-pad/');
 await page.getByRole('button',{name:/Enlarge image/}).first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 expect(errors).toEqual([]);
});

test('case study and article covers open the full-resolution original with keyboard and restore focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const pages = [
    '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/',
    '/projects/macro-pad/',
  ];
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      await page.goto(path);
      const trigger = page.getByRole('button', { name: /Enlarge image/ }).first();
      await trigger.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      // Wait for the lazy lens to replace its temporary Suspense image.
      const original = dialog.locator('.viewer-lens-surface img').first();
      await expect(original).toHaveAttribute('src', new RegExp(path + 'cover\\.(jpg|png|webp)$'));
      await original.evaluate((element: HTMLImageElement) => element.decode());
      const ratios = await original.evaluate((element: HTMLImageElement) => {
        const rect = element.getBoundingClientRect();
        return [rect.width / rect.height, element.naturalWidth / element.naturalHeight];
      });
      expect(ratios[0]).toBeCloseTo(ratios[1], 2);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    }
  }
});

test('homepage links meet AA contrast in both themes, including hover',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 for(const theme of ['light','dark']){
  await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');},theme);
  const links=page.locator('.site-shell a:visible:not(.skip)');
  for(let index=0;index<await links.count();index++){
   const link=links.nth(index);
   for(const hover of [false,true]){
    if(hover)await link.hover();else await page.mouse.move(0,0);
    const result=await link.evaluate(element=>{
     const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d')!;
     const luminance=(color:string)=>{context.fillStyle=color;context.fillRect(0,0,1,1);const channels=context.getImageData(0,0,1,1).data;return [.2126,.7152,.0722].reduce((sum,weight,index)=>{const c=channels[index]/255;return sum+weight*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);},0);};
     let surface:Element=element;
     while(surface.parentElement && getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')surface=surface.parentElement;
     const text=luminance(getComputedStyle(element).color),background=luminance(getComputedStyle(surface).backgroundColor);
     return {text:element.textContent,ratio:(Math.max(text,background)+.05)/(Math.min(text,background)+.05)};
    });
    expect(result.ratio,`${theme} ${result.text} ${hover?'hover':'default'}`).toBeGreaterThanOrEqual(4.5);
   }
  }
 }
});

test('emphasis draws one bright marker stroke per line and keeps text readable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const theme of ['light','dark']){
  await page.emulateMedia({ colorScheme: theme === 'dark' ? 'dark' : 'light' });
  await page.goto('/projects/tether/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  const strong=page.locator('.post-body .highlight-host strong').first();await strong.scrollIntoViewIfNeeded();
  await expect(page.locator('.rough-annotation').first()).toBeAttached();
  const marker=await strong.evaluate(element=>{
   const host=element.closest('.highlight-host')!,svg=host.querySelector('svg')!;
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d')!;
   const rgb=(color:string)=>{context.fillStyle=color;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].slice(0,3);};
   const foreground=rgb(getComputedStyle(element).color),background=rgb(getComputedStyle(document.body).backgroundColor),color=rgb(getComputedStyle(svg.querySelector('path')!).stroke),opacity=Number(getComputedStyle(svg).opacity);
   const lum=(values:number[])=>values.reduce((sum,value,index)=>{const c=value/255;return sum+[.2126,.7152,.0722][index]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);},0);
   const text=lum(foreground),fill=lum(background.map((value,index)=>value*(1-opacity)+color[index]*opacity));
   return {weight:getComputedStyle(element).fontWeight,parentWeight:getComputedStyle(element.closest('p')!).fontWeight,paths:svg.querySelectorAll('path').length,lines:element.getClientRects().length,opacity,stroke:svg.querySelector('path')!.getAttribute('stroke'),contrast:(Math.max(text,fill)+.05)/(Math.min(text,fill)+.05)};
  });
  expect(marker.weight).toBe(marker.parentWeight);
  expect(marker.paths).toBe(marker.lines);
  expect(marker.stroke).toBe('var(--highlight-color)');
  expect(marker.opacity).toBe(theme==='light'?.85:.6);
  expect(marker.contrast).toBeGreaterThanOrEqual(4.5);
 }
});

test('the About page and its project links survive navigation and reload', async ({ page }) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.locator('main')).toContainText('University of Wollongong in Dubai');
    await expect(page.locator('header a[href="/about/"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('main a[href="/projects/macro-pad/"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const heading = await page.locator('h1').innerText();
    await page.reload();
    await expect(page.locator('h1')).toHaveText(heading);
  }
});

test('prerendered pages remain navigable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 820 } });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects' }).click();
    await page.locator('main a[href="/projects/tether/"]').first().click();
    await expect(page.locator('.project-body')).toContainText('The server records the last playback position');
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Blog' }).click();
    await page.locator('main h2 a').first().click();
    await expect(page.locator('.post-body h2').first()).toBeVisible();
  } finally {
    await context.close();
  }
});

test('every prerendered article and project retains its Markdown blocks in order', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const [section, entries] of [['projects', projects], ['blog', posts]] as const) {
      for (const entry of entries) {
        await page.goto(`http://127.0.0.1:4173/${section}/${entry.slug}/`);
        const missing = await page.evaluate(html => {
          const source = new DOMParser().parseFromString(html, 'text/html');
          const selector = 'p, h2, h3, h4, li, pre, th, td';
          const text = (block: Element) => (block.textContent || '').replace(/\s+/g, ' ').trim();
          const expected = Array.from(source.querySelectorAll(selector), text).filter(Boolean);
          const rendered = Array.from(document.querySelectorAll('.case-introduction, .post-body'))
            .flatMap(container => Array.from(container.querySelectorAll(selector), text));
          let cursor = 0;
          return expected.filter(value => {
            const index = rendered.indexOf(value, cursor);
            if (index < 0) return true;
            cursor = index + 1;
            return false;
          });
        }, entry.content);
        expect(missing, entry.title).toEqual([]);
      }
    }
  } finally {
    await context.close();
  }
});

test('direct route loads hydrate the original heading and activate delayed features', async ({ page }) => {
  const errors = capturePageErrors(page);
  page.on('requestfailed', request => {
    if (request.resourceType() === 'script') errors.push(`${request.failure()?.errorText ?? 'failed'} ${request.url()}`);
  });
  page.on('console', message => {
    if (message.type() === 'warning' && /hydrat/i.test(message.text())) errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'dark' });
  for (const path of ['/', '/projects/', '/projects/macro-pad/', '/about/', '/blog/', '/blog/' + posts[0].slug + '/', '/404.html']) {
    await test.step(path, async () => {
      // Stall script downloads until the parser has exposed the static page.
      let release!: () => void;
      const ready = new Promise<void>(resolve => { release = resolve; });
      await page.route('**/assets/*.js', async route => {
        await ready;
        await route.continue();
      });
      const heading = await (async () => {
        try {
          await page.goto(path, { waitUntil: 'commit' });
          return await page.locator('main h1').elementHandle({ timeout: 5000 });
        } finally {
          release();
        }
      })();
      await page.waitForLoadState('load');
      await page.unroute('**/assets/*.js');
      // The server renders the light theme control and the client reconciles it after hydration.
      await expect(page.locator('#theme')).toHaveAttribute('aria-label', /Theme: dark/);
      const reading = path.startsWith('/blog/') && path !== '/blog/'
        || path.startsWith('/projects/') && path !== '/projects/';
      await expect(page.locator('.bottom-blur')).toHaveCount(reading ? 1 : 0);
      if (path === '/') {
        await expect(page.getByRole('button', { name: 'Pause technology strip' })).toBeAttached();
      } else if (path === '/projects/') {
        await page.getByRole('button', { name: 'Gallery' }).click();
        await expect(page.locator('.project-gallery')).toBeVisible();
      } else if (path === '/about/') {
        await page.locator('.global-trigger').click();
        const dialog = page.getByRole('dialog', { name: 'Search site' });
        await expect(dialog).toBeVisible();
        await dialog.getByRole('combobox').fill('GardenX');
        await expect(dialog.getByRole('option').filter({ hasText: 'GardenX' }).first()).toBeVisible();
        await dialog.getByRole('button', { name: 'Close search' }).click();
      } else if (path === '/blog/') {
        await page.getByRole('searchbox').fill('ClarityAI');
        await expect(page.locator('main h2 a')).toHaveCount(1);
      } else if (path === '/404.html') {
        await expect(page.locator('.fuzzy-error canvas')).toBeVisible();
      } else if (path.startsWith('/projects/')) {
        await page.locator('.case-hero button').first().click();
        await expect(page.getByRole('region', { name: /Magnify:/ })).toBeVisible();
        await page.keyboard.press('Escape');
      } else {
        // Annotations mount on intersection, after fonts and article hydration.
        const host = page.locator('.post-body .highlight-host').first();
        await host.scrollIntoViewIfNeeded();
        await expect(host.locator('.rough-annotation')).toBeAttached();
      }
      expect(await heading.evaluate(node => node === document.querySelector('main h1'))).toBe(true);
      expect(errors).toEqual([]);
    });
  }
});
