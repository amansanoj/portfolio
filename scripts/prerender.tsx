import { pages, siteName, type Page } from '../src/lib/pages';
import { publication } from './lib/studio';
import { origin, modified, structured } from './lib/seo';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import type { Post, Project } from '../src/types';
import { loadApp } from '../src/App';
import { posts, projects } from '../src/lib/content';
// Apply the persisted theme before paint without a blocking network request.
const theme = await readFile('dist/theme-init.js', 'utf8');
const template = (await readFile('dist/index.html', 'utf8'))
  .replace('<script src="/theme-init.js"></script>', () => `<script>${theme}</script>`)
  .replace('<script type="module"', '<script type="module" fetchpriority="low"');

if (!template.includes('<!--page-meta-->')) throw new Error('Run vite build before prerendering');

const urls: string[] = [];
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const routes = new Map<string, Page | Post | Project>(Object.entries(pages));
for (const project of projects) routes.set('/projects/'+project.slug+'/', project);
for (const post of posts) routes.set('/blog/'+post.slug+'/', post);
for(const [path, page] of routes){
 const {title: name, description}=page;
 const entry='slug' in page ? page : undefined;
 const post=entry && 'date' in entry ? entry : undefined;
 const title=path==='/' ? name : name+' | '+siteName;
 let meta=`<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${post?'article':'website'}"><meta property="og:url" content="${origin}${path}">`;
 if(path==='/404.html')meta+='<meta name="robots" content="noindex">';else meta+=`<link rel="canonical" href="${origin}${path}">`;
 const imagePath=path==='/404.html' ? '/' : path;
 const imagePage=routes.get(imagePath)!;
 const imageDescription=imagePath==='/' || entry ? imagePage.description : '';
 const image=origin+await publication(imagePath,imagePage.title,imageDescription);
 const imageAlt=imageDescription ? imagePage.title+' – '+imageDescription : imagePage.title;
 meta+=`<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/png"><meta property="og:image:alt" content="${escape(imageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${escape(imageAlt)}">`;
 meta+=`<meta name="author" content="${escape(siteName)}"><meta property="og:site_name" content="${escape(siteName)}"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}">`;
 if (path !== '/404.html') {
   const date = entry && modified(entry);
   urls.push(`<url><loc>${escape(origin+path)}</loc>${date ? '<lastmod>'+date+'</lastmod>' : ''}</url>`);
   if (post) {
     meta+=`<meta property="article:published_time" content="${post.date}"><meta property="article:author" content="${origin}/about/">`;
     if (date) meta+=`<meta property="article:modified_time" content="${date}">`;
   }
   meta+=`<script type="application/ld+json">${structured(path,name,description,image,entry,date)}</script>`;
 }
 const markup=renderToString(await loadApp(path));
 const html=template.replace('<!--page-meta-->',()=>meta).replace('<div id="root"></div>',()=>`<div id="root">${markup}</div>`);
 const target=path.endsWith('.html')?`dist${path}`:`dist${path}index.html`;
 await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});await writeFile(target,html);
}
console.log(`Prerendered ${routes.size} static pages`);

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`);
