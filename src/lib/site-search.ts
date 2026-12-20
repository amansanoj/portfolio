import { listedPages, siteName, type Page } from './pages';
import { posts, projects } from '../App';
import { searchTerms, searchableText } from './search-terms';

export type Destination = Page & { href: string; kind: string };

// This module is imported on demand. Reuse the public entries the app already
// holds, normalizing each once, without shipping another copy of the content.
function entry(link: Destination, keywords = '', content = '') {
  const title = link.title.toLowerCase();
  const tags = (keywords + ' ' + link.description).toLowerCase();
  const text = searchableText(content).toLowerCase();
  return { link, title, tags, text };
}

const keywords: Record<string,string> = {
  '/': 'home',
  '/about/': siteName+' contact email education GitHub',
  '/blog/': 'writing articles posts',
  '/sitemap/': 'site map index navigation',
};

const entries = [
  ...listedPages.map(([href, page]) => entry({ ...page, href, kind: 'Page' }, keywords[href])),
  ...projects.map(p => entry({ title: p.title, description: p.description, href: '/projects/' + p.slug + '/', kind: 'Project' },
    [p.category, p.kind, ...p.stack].join(' '), p.content)),
  ...posts.map(p => entry({ title: p.title, description: p.description, href: '/blog/' + p.slug + '/', kind: 'Post' },
    [p.slug.replaceAll('-', ' '), p.topic, ...(p.tags ?? [])].join(' '), p.content)),
];

export function search(query: string) {
  const terms = searchTerms(query);
  if (!terms.length) return entries.slice(0, 4).map(row => row.link);
  const phrase = terms.join(' ');
  const matches = [];
  for (const { link, title, tags, text } of entries) {
    let score = title === phrase ? 100 : title.startsWith(phrase) ? 25 : title.includes(phrase) ? 15 : 0;
    for (const term of terms) {
      if (title.includes(term)) score += 10;
      else if (tags.includes(term)) score += 6;
      else if (text.includes(term)) score++;
      else { score = 0; break; }
    }
    if (score) matches.push({ link, score });
  }
  return matches.sort((a, b) => b.score - a.score).map(row => row.link);
}
