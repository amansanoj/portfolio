import { test, expect } from 'bun:test';
import { readFile, readdir, access } from 'node:fs/promises';
import sharp from 'sharp';
import posts from '../src/generated/posts.json';

test('every Markdown post has a static, readable URL and sharing metadata',async()=>{
 for(const post of posts){
  const html=await readFile(`dist/blog/${post.slug}/index.html`,'utf8');
  expect(html).toContain('<div class="post-body">');
  expect(html).toContain(`<time class="post-date" dateTime="${post.date}"`);
  expect(html).toContain('<meta property="og:type" content="article">');
  expect(html).toContain('All Posts');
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
   for(const [variant,ratio,widths] of [['preview',16/10,[384,768,1200]],['feature',16/9,[640,960,1440]]] as const){
    const media=item.media[variant];
    expect(media.sources.map(source=>source.width)).toEqual([...widths]);
    expect([media.width,media.height]).toEqual([widths[0],Math.round(widths[0]/ratio)]);
    for(const source of media.sources){
     const decoded=await sharp(`${directory}/${source.file}`).metadata();
     expect([decoded.format,decoded.width,decoded.height]).toEqual(['webp',source.width,Math.round(source.width/ratio)]);
    }
   }
   const og=await sharp(`${directory}/og.jpg`).metadata();
   expect([og.width,og.height]).toEqual([1200,630]);
   if(item.cover){
    expect((await readFile(`${directory}/${item.cover}`)).equals(await readFile(`${section==='blog'?'posts':'projects'}/${item.slug}/${item.cover}`))).toBe(true);
   }
  }
 }
});
test('homepage, 404, verification files and custom domain survive deployment',async()=>{
 const home=await readFile('dist/index.html','utf8');expect(home).toContain('I write software');expect(home).toMatch(/<h2[^>]*id="projects-title"[^>]*>Selected builds<\/h2>/);
 const missing=await readFile('dist/404.html','utf8');expect(missing).toContain('Page Not Found');expect(missing).not.toContain('game-court');expect(missing).toContain('noindex');
 for(const file of ['CNAME','.nojekyll','google8640e0dd51c3c37e.html'])await access(`dist/${file}`);
 expect(await readFile('dist/CNAME','utf8')).toBe(await readFile('public/CNAME','utf8'));
});

test('all projects have readable static pages, navigation, resources and sharing images',async()=>{
 const {default:projects}=await import('../src/generated/projects.json');
 const directory=await readFile('dist/projects/index.html','utf8');
 const home=await readFile('dist/index.html','utf8');
 expect(projects.length).toBeGreaterThanOrEqual(9);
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
   const og=await sharp(`dist${url}og.jpg`).metadata();
   expect([og.width,og.height]).toEqual([1200,630]);
   expect(html).toContain(`https://amansanoj.com${url}og.jpg`);
  }
 }
 expect(home).toContain('href="/projects/macro-pad/"');
 expect(home).toContain('All Projects');
});

test('homepage presents three project stories and About has its own page',async()=>{
 const html=await readFile('dist/index.html','utf8');
 const selection=html.split('id="projects"')[1].split('id="contact"')[0];
 const stories = [...selection.matchAll(/<article\b[^>]*class="landing-feature ([^"]+)"[^>]*>(.*?)<\/article>/gs)];
 expect(stories.map(match => match[1]).sort()).toEqual(['feature-macro-pad','feature-neon-os','feature-tether']);
 for (const [, name, story] of stories) {
  const slug = name.slice('feature-'.length);
  expect(story).toContain(`href="/projects/${slug}/"`);
  expect(story).toMatch(/<img\b[^>]*srcset="[^"]+\d+w[^"]*"/i);
 }
 expect(html).not.toContain('assets/projects/macro-pad.png');
 expect(html).not.toContain('id="about"');
 const about=await readFile('dist/about/index.html','utf8');
 expect(about.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'').trim()).toBeTruthy();
 expect(about).toContain('Kerala');
 expect(about).toContain('href="/about/" aria-current="page"');
 expect(selection).not.toContain('Other Projects');
 for(const name of ['Terminal Portfolio','NanoLink','UI Components','Cardputer Now Playing'])expect(selection).not.toContain(name);
 expect(selection).toContain('All Projects');
 expect(about).toContain('University of Wollongong in Dubai');
 expect(about).toContain('Bachelor of Computer Science, Cyber Security');
 expect(about).toContain('2026');
 expect(about).toContain('2029');
 expect(about).not.toContain('GEMS Our Own Indian School');
 const navigation=html.split('aria-label="Main navigation"')[1].split('</nav>')[0];
 expect(navigation.indexOf('>About<')).toBeLessThan(navigation.indexOf('>Projects<'));
 expect(navigation.indexOf('>Projects<')).toBeLessThan(navigation.indexOf('>Blog<'));
});

test('art direction selects a preview source and focal point while preserving the cover',async()=>{
 const {prepareAssets}=await import('../scripts/lib/content-images');
 const {mkdtemp,mkdir,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const root=await mkdtemp(join(tmpdir(),'portfolio-covers-'));
 try{
  const folder=join(root,'source'),output=join(root,'output');
  await mkdir(folder);
  const original=await sharp({create:{width:400,height:800,channels:3,background:'blue'}}).png().toBuffer();
  await Bun.write(join(folder,'cover.png'),original);
  const stripe=await sharp({create:{width:400,height:160,channels:3,background:'red'}}).png().toBuffer();
  await sharp(original).composite([{input:stripe,left:0,top:0}]).png().toFile(join(folder,'detail.png'));
  await Bun.write(join(folder,'media.json'),JSON.stringify({source:'detail.png',focal:[.5,0],alt:'Red detail on blue'}));
  const result=await prepareAssets(folder,output);
  expect(result.media?.original).toBe('cover.png');
  expect(result.dimensions?.height).toBe(800);
  expect((await readFile(join(output,'cover.png'))).equals(original)).toBe(true);
  const sample=await sharp(join(output,'preview-384.webp')).extract({left:192,top:16,width:1,height:1}).raw().toBuffer();
  expect(sample[0]).toBeGreaterThan(240);
  expect(sample[2]).toBeLessThan(20);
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

test('sharing metadata uses real entry imagery or the shared NeonOS photograph',async()=>{
 const {default:projects}=await import('../src/generated/projects.json');
 const pages=[...['','about/','blog/','projects/','404.html'].map(path=>({path,cover:false})),...posts.map(post=>({path:`blog/${post.slug}/`,cover:Boolean(post.media)})),...projects.map(project=>({path:`projects/${project.slug}/`,cover:Boolean(project.media)}))];
 const fallback='https://amansanoj.com/assets/og/site.jpg';
 const sharedPhoto=await readFile('dist/assets/og/site.jpg');
 expect(sharedPhoto.equals(await readFile('dist/projects/neon-os/og.jpg'))).toBe(true);
 const size=await sharp(sharedPhoto).metadata();
 expect([size.width,size.height]).toEqual([1200,630]);
 for(const page of pages){
  const file=page.path.endsWith('.html')?page.path:`${page.path}index.html`;
  const html=await readFile(`dist/${file}`,'utf8');
  const expected=page.cover?`https://amansanoj.com/${page.path}og.jpg`:fallback;
  expect(html.match(/property="og:image"/g)?.length).toBe(1);
  expect(html).toContain(`<meta property="og:image" content="${expected}">`);
  expect(html).toContain(`<meta name="twitter:image" content="${expected}">`);
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
  expect(html).toContain('<meta property="og:image:width" content="1200">');
  expect(html).toContain('<meta property="og:image:height" content="630">');
 }
});
