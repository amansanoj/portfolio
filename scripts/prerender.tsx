import { origin, modified, structured } from './lib/seo';
import sharp from 'sharp';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { loadApp, posts, projects, route } from '../src/App';
// Apply the persisted theme before paint without a blocking network request.
const theme = await readFile('dist/theme-init.js', 'utf8');
const template = (await readFile('dist/index.html', 'utf8'))
  .replace('<script src="/theme-init.js"></script>', () => `<script>${theme}</script>`)
  .replace('<script type="module"', '<script type="module" fetchpriority="low"');

// Both historical .ico files are actually transparent PNGs. iOS needs opaque artwork.
await sharp('public/favicon.png').resize(180).flatten({background: 'white'}).png().toFile('dist/apple-touch-icon.png');
const urls: string[] = [];
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
for(const path of ['/','/about/','/blog/','/projects/','/sitemap/','/404.html',...projects.map(p=>`/projects/${p.slug}/`),...posts.map(p=>`/blog/${p.slug}/`)]){
 const page=route(path),post=page.post, project=page.project, entry=post||project;
 const title=entry?`${entry.title} - Aman Sanoj`:page.home?'Aman Sanoj – Software and Electronics':page.about?'About - Aman Sanoj':page.list?'Cybersecurity and Software Blog - Aman Sanoj':page.projectList?'Software and Hardware Projects - Aman Sanoj':page.sitemap?'Sitemap - Aman Sanoj':'Page Not Found - Aman Sanoj';
 const description=entry?.summary||(path==='/404.html'?'This page could not be found. Return to Aman Sanoj’s homepage, projects, or blog.':page.home?'Aman Sanoj’s projects and writing on web apps, macOS tools and electronics.':page.about?'Aman Sanoj studies Computer Science at the University of Wollongong in Dubai and builds web apps, Mac tools and electronics projects.':page.projectList?'Web apps, hardware and developer tools by Aman Sanoj.':page.sitemap?'A complete index of Aman Sanoj’s published pages, projects and articles.':'Aman Sanoj writes about software projects, security disclosures and experiments with devices.');
 let meta=`<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${post?'article':'website'}"><meta property="og:url" content="${origin}${path}">`;
 if(path==='/404.html')meta+='<meta name="robots" content="noindex">';else meta+=`<link rel="canonical" href="${origin}${path}">`;
 const image=entry?.media?`${origin}${path}og.jpg`:`${origin}/assets/og/site.jpg`;
 const imageAlt=entry?.media?.alt ?? 'A breadboard with an ESP32 and an OLED showing the NeonOS light controls.';
 meta+=`<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${escape(imageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${escape(imageAlt)}">`;
 meta+=`<meta name="author" content="Aman Sanoj"><meta property="og:site_name" content="Aman Sanoj"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}">`;
 if (path !== '/404.html') {
   const date = entry && modified(entry);
   urls.push(`<url><loc>${escape(origin+path)}</loc>${date ? '<lastmod>'+date+'</lastmod>' : ''}</url>`);
   if (post) {
     meta+=`<meta property="article:published_time" content="${post.date}"><meta property="article:author" content="${origin}/about/">`;
     if (date) meta+=`<meta property="article:modified_time" content="${date}">`;
   }
   meta+=`<script type="application/ld+json">${structured(path,title,description,image,entry,date)}</script>`;
 }
 const markup=renderToString(await loadApp(path));
 const html=template.replace('<!--page-meta-->',()=>meta).replace('<div id="root"></div>',()=>`<div id="root">${markup}</div>`);
 const target=path.endsWith('.html')?`dist${path}`:`dist${path}index.html`;
 await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});await writeFile(target,html);
}
console.log(`Prerendered ${posts.length+projects.length+6} static pages`);

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`);
