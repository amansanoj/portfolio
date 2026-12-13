import { highlightShell } from './lib/highlight-shell';
import { readdir, readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { projectCategories, type Project } from '../src/types';
import { closeDiagramRenderer, markdownWithDiagrams } from './lib/mermaid';
import seedDates from './project-dates.seed.json';
import { projectRepository, refreshProjectDates, type ActivityCache } from './lib/project-dates';
import { updateActivity } from './refresh-activity';
import { prepareAssets } from './lib/content-images';

type ProjectMetadata = Partial<Pick<Project, 'category' | 'kind' | 'period' | 'directorySummary' | 'completed' | 'lastUpdated' | 'order' | 'stack' | 'links'>>;

const pendingActivity = process.env.PERSONAL_ACTIVITY_PREPARED ? undefined : updateActivity();

async function readContent(folder: string) {
  const source = await readFile(path.join(folder,'README.md'),'utf8');
  const heading = source.match(/^\s*# ([^\n]+)\n/);
  if (!heading) throw new Error(`Start ${folder}/README.md with # Project or Post Title`);
  let content = highlightShell(await markdownWithDiagrams(source.slice(heading[0].length), folder));
  // Reserve space for local images before they load, including animated demos.
  for (const match of [...content.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g)]) {
    const file=path.resolve(folder,match[1]);
    if (!file.startsWith(path.resolve(folder)+path.sep)) continue;
    try {
      const image=await sharp(file).metadata();
      if(image.width&&image.height&&!/\bwidth=/.test(match[0]))content=content.replace(match[0],match[0].replace('<img ',`<img width="${image.width}" height="${image.pageHeight||image.height}" `));
    } catch { /* Remote or unavailable images keep their natural fallback. */ }
  }
  let summary=(content.match(/<p>([\s\S]*?)<\/p>/)?.[1]||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  if(summary.length>220)summary=summary.slice(0,217).replace(/\s+\S*$/,'')+'...';
  return {title:heading[1].trim(),content,summary};
}

async function directories(folder: string) {
  return (await readdir(folder,{withFileTypes:true})).filter(entry=>entry.isDirectory());
}

await mkdir('src/generated',{recursive:true});
await rm('public/blog',{recursive:true,force:true});
await mkdir('public/blog',{recursive:true});
const posts=[];
for (const entry of (await directories('posts')).sort((a,b)=>b.name.localeCompare(a.name))) {
  const slug=entry.name;
  if(!/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error(`Invalid post directory: ${slug}`);
  const slugDate=slug.slice(0,10);
  const validDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if(!validDate(slugDate))throw new Error(`Invalid date: ${slug}`);
  const folder=path.join('posts',slug);
  let metadata: Partial<Pick<import('../src/types').Post, 'date' | 'topic' | 'tags'>> = {};
  try { metadata = JSON.parse(await readFile(path.join(folder, 'post.json'), 'utf8')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  const date=metadata.date === undefined ? slugDate : metadata.date;
  if (!validDate(date)) throw new Error(`${slug}: invalid publication date`);
  if (metadata.topic !== undefined && (typeof metadata.topic !== 'string' || !metadata.topic.trim())) {
    throw new Error(`${slug}: topic must be nonempty text`);
  }
  if (metadata.tags !== undefined && (!Array.isArray(metadata.tags) ||
    metadata.tags.some(tag => typeof tag !== 'string' || !tag.trim()))) {
    throw new Error(`${slug}: tags must be nonempty text labels`);
  }
  const article = await readContent(folder);
  const words = article.content.replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;
  posts.push({slug,date,topic:metadata.topic,tags:metadata.tags,...article,readingMinutes:Math.max(1,Math.ceil(words/220)),...await prepareAssets(folder,path.join('public/blog',slug))});
}
posts.sort((a,b)=>b.date.localeCompare(a.date)||b.slug.localeCompare(a.slug));
await writeFile('src/generated/posts.json',JSON.stringify(posts,null,2));

await rm('public/projects',{recursive:true,force:true});
await mkdir('public/projects',{recursive:true});
const projects=[];
for(const entry of await directories('projects')) {
  const slug=entry.name;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error(`Invalid project directory: ${slug}`);
  const folder=path.join('projects',slug);
  let metadata: ProjectMetadata={};
  try { metadata=JSON.parse(await readFile(path.join(folder,'project.json'),'utf8')); }
  catch(error) { if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error; }
  for(const key of ['kind','period','directorySummary'] as const)if(metadata[key]!==undefined&&typeof metadata[key]!=='string')throw new Error(`${slug}: ${key} must be text`);
  if (metadata.category !== undefined && !projectCategories.includes(metadata.category)) {
    throw new Error(`${slug}: category must be one of ${projectCategories.join(', ')}`);
  }
  if (metadata.completed !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(metadata.completed)) {
    throw new Error(`${slug}: completed must use YYYY-MM`);
  }
  if(metadata.order!==undefined&&(!Number.isFinite(metadata.order)))throw new Error(`${slug}: order must be a number`);
  if(metadata.stack&&(!Array.isArray(metadata.stack)||metadata.stack.some(item=>typeof item!=='string')))throw new Error(`${slug}: stack must be an array of strings`);
  if(metadata.links&&(!Array.isArray(metadata.links)||metadata.links.some(link=>typeof link.label!=='string'||!link.label.trim()||typeof link.url!=='string'||! /^(https:\/\/|\/(?!\/))/.test(link.url))))throw new Error(`${slug}: links require a label and HTTPS or site-relative URL`);
  projects.push({slug,directorySummary:metadata.directorySummary,lastUpdated:metadata.lastUpdated,completed:metadata.completed,category:metadata.category,...await readContent(folder),...await prepareAssets(folder,path.join('public/projects',slug)),kind:metadata.kind||'',period:metadata.period||'',stack:metadata.stack||[],links:metadata.links||[],order:metadata.order??1000});
}
projects.sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title));
const cachePath = '.cache/project-dates.json';
let cachedDates: ActivityCache = {};
try { cachedDates = JSON.parse(await readFile(cachePath, 'utf8')); }
catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
const repos = projects.map(project => projectRepository(project.links));
const activity = await refreshProjectDates(repos.filter(repo => repo !== undefined), { ...seedDates, ...cachedDates });
await mkdir('.cache', { recursive: true });
await writeFile(cachePath, JSON.stringify(activity, null, 2));
await pendingActivity;
projects.forEach((project, index) => {
  const repo = repos[index];
  const date = (repo && activity[repo]) || project.lastUpdated;
  project.lastUpdated = date && Number.isFinite(Date.parse(date)) ? new Date(date).toISOString() : undefined;
});
await writeFile('src/generated/projects.json',JSON.stringify(projects,null,2));
console.log(`Prepared ${posts.length} posts and ${projects.length} projects with image variants`);

await mkdir('public/assets/og', { recursive:true });
await copyFile('public/projects/neon-os/og.jpg','public/assets/og/site.jpg');
await closeDiagramRenderer();
