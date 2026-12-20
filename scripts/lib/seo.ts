import { pages, siteName } from '../../src/lib/pages';
import { execFileSync } from 'node:child_process';
import type { Post, Project } from '../../src/types';

export const origin = 'https://amansanoj.com';
const person = {
  '@type': 'Person', '@id': origin + '/about/#person', name: siteName,
  url: origin + '/about/',
  sameAs: ['https://github.com/amansanoj', 'https://www.linkedin.com/in/amansanoj'],
};
const website = { '@type': 'WebSite', '@id': origin + '/#website', name: person.name,
  url: origin + '/', author: { '@id': person['@id'] } };

// A repository commit describes software activity, not an edit to a case study.
// A shallow checkout's boundary can masquerade as the latest document change.
function git(...args: string[]) {
  try { return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim(); }
  catch { return ''; }
}
const fullHistory = git('rev-parse', '--is-shallow-repository') === 'false';
export function modified(entry: Post | Project) {
  if (!fullHistory) return;
  const folder = 'date' in entry ? 'posts' : 'projects';
  const date = git('log', '-1', '--format=%cs', '--', folder + '/' + entry.slug);
  if (date && (!('date' in entry) || date >= entry.date)) return date;
}

export function structured(path: string, title: string, description: string, image: string,
  entry?: Post | Project, dateModified?: string) {
  const url = origin + path;
  const about = path === '/about/';
  const section = path.split('/')[1];
  const type = about ? 'ProfilePage' : entry ? ('date' in entry ? 'BlogPosting' : 'CreativeWork')
    : section ? 'CollectionPage' : 'WebPage';
  const page = {
    '@type': type, '@id': url + '#page', url, name: title, headline: title, description,
    isPartOf: { '@id': website['@id'] }, inLanguage: 'en',
    mainEntity: about ? { '@id': person['@id'] } : undefined,
    author: entry ? { '@id': person['@id'] } : undefined,
    image, dateModified,
    ...(entry && 'date' in entry && { datePublished: entry.date }),
  };
  const graph: object[] = [person, website, page];
  if (entry) {
    const items = [[siteName, '/'], [section === 'blog' ? pages['/blog/'].title : pages['/projects/'].title, '/' + section + '/'], [entry.title, path]];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, href], i) =>
      ({ '@type': 'ListItem', position: i + 1, name, item: origin + href })) });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
