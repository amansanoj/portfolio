import './personal-activity.test';
import { test, expect } from 'bun:test';
import { readFile, readdir, access } from 'node:fs/promises';
import sharp from 'sharp';
import posts from '../src/generated/posts.json';

test('every Markdown post has a static, readable URL and sharing metadata',async()=>{
 const directory=await readFile('dist/blog/index.html','utf8');
 const disclosure=posts.find(post=>post.slug==='2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal');
 expect(disclosure?.date).toBe('2026-06-02');
 expect(disclosure?.description).toContain('formally recognized');
 expect(await access('dist/blog/2026-05-22-reporting-an-authorization-bug-in-the-cbse-pvr-portal/index.html').then(()=>true,()=>false)).toBe(false);
 for(const path of ['dist/index.html','dist/about/index.html']){
  const page=await readFile(path,'utf8');
  expect(page).toContain('/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/');
  expect(page).toContain('Recognized by CERT-In');
 }
 expect(disclosure?.content).not.toContain('Originally published on May 22, 2026.');
 expect(posts.map(post=>post.date)).toEqual(posts.map(post=>post.date).sort().reverse());
 for(const slug of ['2026-07-11-transferring-files-to-an-iphone-with-vlc','2026-07-19-recovering-my-iphone-after-a-beta-update']){
  expect(posts.some(post=>post.slug===slug)).toBe(false);
  expect(directory).not.toContain(`href="/blog/${slug}/"`);
  expect(await access(`dist/blog/${slug}/index.html`).then(()=>true,()=>false)).toBe(false);
 }
 for(const post of posts){
  const html=await readFile(`dist/blog/${post.slug}/index.html`,'utf8');
  expect(html).toContain('<div class="post-body">');
  expect(html).toContain(`<time class="post-date" dateTime="${post.date}"`);
  expect(html).toContain('<meta property="og:type" content="article">');
  expect(html).toContain('All posts');
  expect(html.match(/<strong>/g)?.length).toBe(post.content.match(/<strong>/g)?.length);
 }
});
test('responsive media is produced only for entries with source imagery',async()=>{
 const {default:projects}=await import('../src/generated/projects.json');
 for(const [section,items] of [['projects',projects],['blog',posts]] as const){
  for(const item of items){
   const directory=`dist/${section}/${item.slug}`;
   if (!item.media) {
    expect(item.cover).toBeUndefined();
    expect(item.dimensions).toBeNull();
    const files=await readdir(directory);
    expect(files.filter(file=>/^(preview-|feature-|thumbnail\.webp|og\.jpg)/.test(file))).toEqual([]);
    continue;
   }
   expect(item.media.alt.length).toBeGreaterThan(8);
   for(const [variant,ratio,widths] of [['preview',4/3,[384,768,1200]],['feature',4/3,[640,960,1440]]] as const){
    const media=item.media[variant];
    const original = (await sharp(`${directory}/${item.media.original}`).metadata()).autoOrient;
    const limit = Math.max(4, Math.floor(Math.max(original.width, original.height * ratio) / 4) * 4);
    const expected = [...new Set(widths.map(width => Math.min(width, limit)))];
    expect(media.sources.map(source=>source.width)).toEqual(expected);
    expect([media.width,media.height]).toEqual([expected[0],expected[0]/ratio]);
    for(const source of media.sources){
     const decoded=await sharp(`${directory}/${source.file}`).metadata();
     expect([decoded.format,decoded.width,decoded.height]).toEqual(['webp',source.width,Math.round(source.width/ratio)]);
    }
   }
   if(item.cover){
    expect((await readFile(`${directory}/${item.cover}`)).equals(await readFile(`${section==='blog'?'posts':'projects'}/${item.slug}/${item.cover}`))).toBe(true);
   }
  }
 }
});
test('homepage, 404, verification files and custom domain survive deployment',async()=>{
 const home=await readFile('dist/index.html','utf8');expect(home).toContain('I build software');expect(home).not.toContain('Selected builds');
 const missing=await readFile('dist/404.html','utf8');expect(missing).toContain('Page Not Found');expect(missing).not.toContain('game-court');expect(missing).toContain('noindex');
 for(const file of ['CNAME','.nojekyll','google8640e0dd51c3c37e.html'])await access(`dist/${file}`);
 expect(await readFile('dist/CNAME','utf8')).toBe(await readFile('public/CNAME','utf8'));
});

test('all projects have readable static pages, navigation, resources and sharing images',async()=>{
 const {default:projects}=await import('../src/generated/projects.json');
 const directory=await readFile('dist/projects/index.html','utf8');
 const home=await readFile('dist/index.html','utf8');
 expect(projects.length).toBeGreaterThanOrEqual(8);
 for(const slug of ['nanolink','mail-relay','ui-components']){
  expect(projects.some(project=>project.slug===slug)).toBe(false);
  expect(directory).not.toContain(`href="/projects/${slug}/"`);
 }
 for(const project of projects){
  const url=`/projects/${project.slug}/`;
  expect(directory).toContain(`href="${url}"`);
  const html=await readFile(`dist${url}index.html`,'utf8');
  const title = html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'');
  expect(title).toBe(project.title);
  expect(html).toContain('class="post-body project-body"');
  expect(html).toContain(`<link rel="canonical" href="https://amansanoj.com${url}">`);
  expect(html).toContain('href="/projects/" aria-current="page"');
  for(const link of project.links)expect(html).toContain(link.url.replace(/&/g,'&amp;'));
  if(project.cover){
   const thumbnail=await sharp(`dist${url}thumbnail.webp`).metadata();
   expect(thumbnail.width).toBe(project.dimensions!.thumbnailWidth);
   expect(thumbnail.height).toBe(project.dimensions!.thumbnailHeight);
  }
 }
 expect(home).toContain('href="/projects/macro-pad/"');
 expect(home).toContain('View projects');
});

test('homepage presents one curated gallery and About has its own page',async()=>{
 const html=await readFile('dist/index.html','utf8');
 const selection=html.split('id="projects"')[1].split('id="contact"')[0];
 const stories = [...selection.matchAll(/<a\b[^>]*href="\/projects\/([^/"]+)\/"[^>]*>(.*?)<\/a>/gs)];
 const photos = stories.filter(match => match[2].includes('<img'));
 expect(photos.map(match => match[1])).toEqual(['cardputer-now-playing','neon-os','tether','terminal-portfolio','macro-pad']);
 for (const [, slug, story] of photos) {
  expect(story).toContain(`/projects/${slug}/feature-`);
  expect(story).toMatch(/<img\b[^>]*srcset="[^"]+\d+w[^"]*"/i);
 }
 expect(html).not.toMatch(/journal-comparison|Player drift|drift-control/);
 expect(html).not.toContain('assets/projects/macro-pad.png');
 expect(html).not.toContain('id="about"');
 const about=await readFile('dist/about/index.html','utf8');
 expect(about.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'').trim()).toBeTruthy();
 expect(about).not.toContain('about-kicker');
 expect(about).toContain('href="/about/" aria-current="page"');
 expect(about).not.toContain('workbench-selector');
 expect(about).toContain('University of Wollongong in Dubai');
 expect(about).toContain('Bachelor of Computer Science (Cyber Security)');
 expect(about).toContain('Sep 2026 – 2029 (expected)');
 expect(about).not.toContain('I study at the University of Wollongong in Dubai.');
 expect(about).not.toContain('GEMS Our Own Indian School');
 const navigation=html.split('aria-label="Main navigation"')[1].split('</nav>')[0];
 expect(navigation.indexOf('>About<')).toBeLessThan(navigation.indexOf('>Projects<'));
 expect(navigation.indexOf('>Projects<')).toBeLessThan(navigation.indexOf('>Blog<'));
});

test('finished artwork overrides legacy framing and retains its complete composition',async()=>{
 const {prepareAssets}=await import('../scripts/lib/content-images');
 const {mkdtemp,mkdir,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const root=await mkdtemp(join(tmpdir(),'portfolio-covers-'));
 try{
  const folder=join(root,'source'),output=join(root,'output');
  await mkdir(folder);
  const original=await readFile('projects/macro-pad/profiles.png');
  await Bun.write(join(folder,'cover.png'),original);
  await Bun.write(join(folder,'media.json'),JSON.stringify({source:'detail.png',focal:[.5,0],padding:.1,background:'blue'}));
  const result=await prepareAssets(folder,output);
  expect(result.media?.original).toBe('cover.png');
  expect(result.dimensions?.height).toBe((await sharp(original).metadata()).height);
  expect((await readFile(join(output,'cover.png'))).equals(original)).toBe(true);
  // Lossless alpha preserves the silhouette, even at the edges of legacy artwork.
  for(const variant of [result.media!.preview,result.media!.feature]){
   const {width,height,sources}=variant;
   const expected=await sharp(original).resize(width,height,{fit:'contain',background:'transparent'})
    .extractChannel('alpha').raw().toBuffer();
   const actual=await sharp(join(output,sources[0].file)).extractChannel('alpha').raw().toBuffer();
   expect(actual.equals(expected)).toBe(true);
  }
 }finally{await rm(root,{recursive:true,force:true});}
});

test('every prerendered page links to existing local routes, images and anchors',async()=>{
 const {readdir}=await import('node:fs/promises');
 const {join,relative}=await import('node:path');
 const files=await readdir('dist',{recursive:true});
 for(const file of files.filter(file=>file.endsWith('.html'))){
  const html=await readFile(join('dist',file),'utf8');
  const pageUrl=new URL(file,'https://portfolio.test/');
  const urls = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(match => match[1]);
  for (const match of html.matchAll(/\bsrcset="([^"]+)"/gi)) {
   urls.push(...match[1].split(',').map(candidate => candidate.trim().split(/\s+/)[0]));
  }
  for(const reference of urls){
   const url=new URL(reference.replace(/&amp;/g,'&'),pageUrl);
   if(url.origin!==pageUrl.origin)continue;
   const path=decodeURIComponent(url.pathname);
   const target=join('dist',path.endsWith('/')?`${path}index.html`:path);
   try { await access(target); } catch { throw new Error(`${file}: missing local target ${reference}`); }
   if(url.hash&&target.endsWith('.html')){
    const destination=await readFile(target,'utf8');
    expect(destination,`${relative('dist',target)}: ${url.hash}`).toContain(`id="${decodeURIComponent(url.hash.slice(1))}"`);
   }
  }
 }
});

test('source entries and top-level pages drive all metadata and Studio images', async () => {
 const { pages } = await import('../src/lib/pages');
 const { default: projects } = await import('../src/generated/projects.json');
 const { excerpt } = await import('../scripts/lib/excerpt');
 const routes = new Map<string, {title:string; description:string}>(Object.entries(pages));
 for (const [folder, section, metadata, entries] of [
   ['posts','blog','post.json',posts], ['projects','projects','project.json',projects],
 ] as const) {
   const dirs = (await readdir(folder, {withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name);
   expect(entries.map(item=>item.slug).sort()).toEqual(dirs.sort());
   for (const item of entries) {
     const base=folder+'/'+item.slug+'/';
     const markdown=await readFile(base+'README.md','utf8');
     const json=Bun.file(base+metadata);
     const data=await json.exists() ? await json.json() : {};
     expect(item.title).toBe(markdown.trimStart().split('\n')[0].slice(2).trim());
     expect(item.description).toBe(data.description?.trim() || excerpt(item.content));
     expect(item.description).toBeTruthy();
     expect(data).not.toHaveProperty('directorySummary');
     routes.set('/'+section+'/'+item.slug+'/',item);
   }
 }
 const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const images=new Set<string>();
 for(const [path,{title,description}] of routes){
  const html=await readFile('dist'+path+(path.endsWith('/')?'index.html':''),'utf8');
  const documentTitle=escape(path==='/' ? title : title+' | Aman Sanoj');
  expect(html).toContain('<title>'+documentTitle+'</title>');
  expect(html).toContain('<meta property="og:title" content="'+documentTitle+'">');
  expect(html).toContain('<meta name="twitter:title" content="'+documentTitle+'">');
  for(const attr of ['name="description"', 'property="og:description"', 'name="twitter:description"'])
    expect(html).toContain('<meta '+attr+' content="'+escape(description)+'">');
  const expected=html.match(/property="og:image" content="([^"]+)"/)![1];
  expect(expected.startsWith('https://amansanoj.com/assets/studio/')).toBe(true);
  expect(html).toContain('<meta name="twitter:image" content="'+expected+'">');
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
  expect(html).toContain('<meta property="og:image:width" content="1200">');
  expect(html).toContain('<meta property="og:image:height" content="630">');
  expect(html.match(/property="og:image"/g)?.length).toBe(1);
  if(path!=='/404.html'){
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const page=graph.find((n:Record<string,string>)=>n['@id']==='https://amansanoj.com'+path+'#page');
    expect(page).toMatchObject({name:title,headline:title,description,image:expected});
    if(!(path in pages)) expect(graph.find((n:Record<string,string>)=>n['@type']==='BreadcrumbList').itemListElement.at(-1).name).toBe(title);
  }
  const image=new URL(expected).pathname;
  images.add(image.split('/').at(-1)!);
  const size=await sharp('dist'+image).metadata();
  const layout=JSON.parse(size.comments!.find(c=>c.keyword==='Description')!.text);
  expect([size.width,size.height,size.format]).toEqual([1200,630,'png']);
  expect(layout.regions.content.width).toBe(750);
  const imagePage=path==='/404.html' ? pages['/'] : {title,description};
  const hasCaption=path==='/' || path==='/404.html' || !(path in pages);
  expect(layout.text.title.lines.join(' ')).toBe(imagePage.title);
  expect(layout.text.title.truncated).toBe(false);
  if(!hasCaption) expect(layout.text.description).toBeNull();
  else {
    expect(layout.text.description.lines.join(' ')).toBe(imagePage.description);
    expect(layout.text.description.truncated).toBe(false);
  }
  const alt=escape(hasCaption ? imagePage.title+' – '+imagePage.description : imagePage.title);
  expect(html).toContain('<meta property="og:image:alt" content="'+alt+'">');
  expect(html).toContain('<meta name="twitter:image:alt" content="'+alt+'">');
 }
 expect(images.size).toBe(routes.size-1);
 const files=(await readdir('dist/assets/studio')).filter(f=>/-[a-f0-9]{12}\.png$/.test(f));
 expect(files.sort()).toEqual([...images].sort());
});

test('repository dates use the default branch and retain cached values on API failure', async () => {
 const { projectRepository, refreshProjectDates } = await import('../scripts/lib/project-dates');
 const cached = { 'owner/cached': '2025-01-01T00:00:00.000Z' };
 const calls: string[] = [];
 const request = (async (url: string, options: RequestInit) => {
  calls.push(url);
  expect(options.headers).toMatchObject({ Authorization: 'Bearer test-token' });
  if (!url.includes('/fresh/')) return new Response(null, { status: 404 });
  return Response.json([{ commit: { committer: { date: '2026-01-02T03:04:05Z' } } }]);
 }) as typeof fetch;
 expect(projectRepository([{ label: 'GitHub', url: 'https://github.com/Owner/Fresh' }])).toBe('owner/fresh');
 expect(projectRepository([{ label: 'GitHub', url: 'https://github.com/amansanoj/portfolio' }])).toBeUndefined();
 expect(projectRepository([{ label: 'Notes', url: 'https://github.com/amansanoj/portfolio-v1/blob/main/notes' }])).toBeUndefined();
 expect(await refreshProjectDates(['owner/fresh', 'owner/cached', 'owner/missing'], cached, request, 'test-token'))
  .toEqual({ ...cached, 'owner/fresh': '2026-01-02T03:04:05.000Z' });
 expect(calls).toContain('https://api.github.com/repos/owner/fresh/commits?per_page=1');
});

test('discovery, canonical URLs, linked schema and internal targets agree', async () => {
 const origin = 'https://amansanoj.com';
 const sitemap = await readFile('dist/sitemap.xml','utf8');
 expect(await readFile('dist/robots.txt','utf8')).toContain('Sitemap: '+origin+'/sitemap.xml');
 const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 const {default:projects}=await import('../src/generated/projects.json');
 expect(new Set(urls).size).toBe(5+posts.length+projects.length);
 expect(urls.length).toBe(new Set(urls).size);
 const titles = new Set<string>();
 const descriptions = new Set<string>();
 for(const url of urls){
  expect(url.startsWith(origin+'/') && url.endsWith('/') && !url.includes('?')).toBe(true);
  const path = new URL(url).pathname;
  const html = await readFile('dist'+path+'index.html','utf8');
  expect(html).toContain('<link rel="canonical" href="'+url+'">');
  expect(html).not.toContain('noindex');
  expect(html.match(/<h1\b/g)?.length).toBe(1);
  const title = html.match(/<title>([^<]+)<\/title>/)![1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)![1];
  titles.add(title);
  descriptions.add(description);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
  const types = graph.map((node:Record<string,string>) => node['@type']);
  expect(types).toContain('Person');
  expect(types).toContain('WebSite');
  if(path === '/about/') expect(types).toContain('ProfilePage');
  if(path.split('/').length === 4){
   expect(types).toContain(path.startsWith('/blog/')?'BlogPosting':'CreativeWork');
   expect(types).toContain('BreadcrumbList');
  }
  for(const [,target] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
   const file = decodeURIComponent(new URL(target,origin).pathname);
   await access('dist'+file+(file.endsWith('/')?'index.html':''));
  }
 }
 expect(titles.size).toBe(urls.length);
 expect(descriptions.size).toBe(urls.length);
 const manifest=JSON.parse(await readFile('dist/site.webmanifest','utf8'));
 expect(manifest.scope).toBe('/');
 expect(manifest.display).toBe('browser');
 expect(manifest.start_url).toBe('/');
 expect(manifest.icons.map((i:{purpose:string;sizes:string})=>i.purpose+i.sizes)).toEqual(['any192x192','any512x512','maskable192x192','maskable512x512']);
 for(const icon of manifest.icons){
  const info=await sharp('dist'+icon.src).metadata();
  const layout=JSON.parse(info.comments!.find(c=>c.keyword==="Description")!.text);
  expect(layout.grid).toBe("editorial-signature-1-2-2");
  expect(layout.title).toBe("Portfolio");
  expect(layout.variant).toBe(icon.purpose==="any"?"standard":"maskable");
  expect(info.width+'x'+info.height).toBe(icon.sizes);
  expect(info.format).toBe('png');
 }
 for(const n of [16,32,48,128,180]){
  const file=n===180?'assets/studio/apple-touch-icon.png':n===128?'favicon.png':'favicon-'+n+'.png';
  const info=await sharp('dist/'+file).metadata();
  expect([info.width,info.height]).toEqual([n,n]);
 }
 const ico=await readFile('dist/favicon.ico');
 expect([...ico.subarray(0,6)]).toEqual([0,0,1,0,1,0]);
 expect(ico.subarray(22).equals(await readFile('dist/favicon-dark.png'))).toBe(true);
 const logo=await readFile('dist/assets/vendor/logo.svg','utf8');
 const {default:tokens}=await import('../public/assets/vendor/brand-tokens.json');
 for(const theme of ['light','dark'] as const){
  const svg=await readFile('dist/assets/favicon-'+theme+'.svg','utf8');
  expect(svg).toBe(logo.replaceAll(tokens.color.hex.light.base.primary,tokens.color.hex[theme].base.primary));
  const raster=await sharp(Buffer.from(svg)).resize(128,128,{fit:'contain',background:'transparent'}).png().toBuffer();
  expect(raster.equals(await readFile(theme==='dark'?'dist/favicon-dark.png':'dist/favicon.png'))).toBe(true);
 }
});

test('Mermaid rendering strips active content, scopes repeated SVG IDs and falls back to source', async () => {
  const { markdownWithDiagrams, closeDiagramRenderer } = await import('../scripts/lib/mermaid');
  try {
    const fence = '```mermaid\nflowchart TB\naccTitle: Test pipeline\naccDescr: A sends to B.\nA --> B\nclick A "https://example.com"\n```\n';
    const html = await markdownWithDiagrams(fence + '\n' + fence, 'fixture');
    expect(html.match(/role="img"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Test pipeline"');
    expect(html).not.toMatch(/<a\s|foreignObject|https:\/\/example\.com|<style/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).toMatch(/marker-end="url\(#mermaid-/);
    const fallback = await markdownWithDiagrams('```mermaid\nflowchart TB\nA[\n```', 'invalid fixture');
    expect(fallback).toContain('class="language-text"');
    expect(fallback).toContain('A[');
  } finally {
    await closeDiagramRenderer();
  }
}, 30000);

test('a compliant PNG takes precedence and fills every cover derivative', async () => {
  const { prepareAssets } = await import('../scripts/lib/content-images');
  const { mkdtemp, mkdir, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const root = await mkdtemp(join(tmpdir(), 'portfolio-4-by-3-'));
  try {
    const source = join(root, 'source'), output = join(root, 'output');
    await mkdir(source);
    const original = await sharp({
      create: { width: 2560, height: 1920, channels: 3, background: '#acbad4' },
    }).png().toBuffer();
    await Bun.write(join(source, 'cover.png'), original);
    await Bun.write(join(source, 'cover.jpg'), await sharp(original).jpeg().toBuffer());
    const result = await prepareAssets(source, output);
    expect(result.media!.original).toBe('cover.png');
    expect(await readFile(join(output, 'cover.png'))).toEqual(original);
    for (const variant of [result.media!.preview, result.media!.feature]) {
      for (const { file, width } of variant.sources) {
        const decoded = await sharp(join(output, file)).stats();
        expect(decoded.isOpaque).toBe(true);
        const { width: w, height: h } = await sharp(join(output, file)).metadata();
        expect([w, h]).toEqual([width, width * 3 / 4]);
      }
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('the HTML sitemap and global footer expose current published destinations',async()=>{
 const {default:projects}=await import('../src/generated/projects.json');
 const map=await readFile('dist/sitemap/index.html','utf8');
 for(const entry of projects) expect(map).toContain('href="/projects/'+entry.slug+'/"');
 for(const entry of posts) expect(map).toContain('href="/blog/'+entry.slug+'/"');
 for(const file of ['dist/index.html','dist/about/index.html','dist/404.html']){
  const html=await readFile(file,'utf8');
  expect(html).toContain('aria-label="Footer navigation"');
  expect(html).toContain('href="/sitemap/"');
  expect(html.match(/href="mailto:me@amansanoj.com"/g)?.length).toBe(1);
 }
});

test('image warmup manifest only includes responsive previews',async()=>{
 const {default:manifest}=await import('../src/generated/image-preload.json');
 const {default:projects}=await import('../src/generated/projects.json');
 expect(manifest.version).toMatch(/^[a-f0-9]{64}$/);
 expect(new Set(manifest.urls).size).toBe(manifest.urls.length);
 for(const [section,entries] of [['projects',projects],['blog',posts]] as const){
  for(const entry of entries){
   if(!entry.media)continue;
   const base='/'+section+'/'+entry.slug+'/';
   for(const source of entry.media.preview.sources)
    expect(manifest.urls).toContain(base+source.file);
   if(entry.media.original)expect(manifest.urls).not.toContain(base+entry.media.original);
  }
 }
 for(const url of manifest.urls)await access('dist'+decodeURIComponent(url));
 expect(manifest.urls.every(path=>/\/preview-\d+\.webp$/.test(path))).toBe(true);
 const home=await readFile('dist/index.html','utf8');
 const gallery=home.match(/<img\b[^>]*>/g)??[];
 expect(gallery.length).toBeGreaterThan(4);
 for(const image of gallery)expect(image).toContain('loading="eager"');
});

test('Markdown references become plain text once before excerpts and metadata are escaped', async () => {
  const { excerpt } = await import('../scripts/lib/excerpt');
  expect(excerpt('<p>India&#39;s <strong>CBSE&#x27;s</strong> &amp; &lt;code&gt; &amp;lt;</p>'))
    .toBe("India's CBSE's & <code> &lt;");
  const long = 'word '.repeat(60).trim();
  expect(excerpt('<p>'+long+'</p><p>Next paragraph</p>')).toBe(long);
  const post = posts.find(item => item.slug.includes('cbse-pvr'))!;
  expect(post.description).toContain("India's");
  expect(post.description).toContain("CBSE's");
  for (const path of ['blog', 'blog/' + post.slug]) {
    const html = await readFile('dist/' + path + '/index.html', 'utf8');
    expect(html).not.toMatch(/&amp;#(?:39|x27);/i);
  }
});

test('one UTC date style is used across the site', async () => {
  const { formatDate } = await import('../src/lib/date');
  expect(formatDate('2026-06-02')).toBe('02 Jun 2026');
  expect(formatDate('2026-06-02T23:55:00-04:00', true)).toBe('03 Jun 2026, 03:55');
});
