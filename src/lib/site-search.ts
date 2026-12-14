import { posts, projects } from '../App';
import { searchTerms } from './search-terms';

export type Destination = { title: string; href: string; kind: string; summary?: string };

// This module is imported on demand. Reuse the public entries the app already
// holds, normalizing each once, without shipping another copy of the content.
function entry(link: Destination, keywords = '', content = '') {
  const title = link.title.toLowerCase();
  const tags = keywords.toLowerCase();
  const text = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  return { link, title, tags, text };
}

const entries = [
  entry({ title: 'Home', href: '/', kind: 'Page' }, 'Aman Sanoj'),
  entry({ title: 'About', href: '/about/', kind: 'Page' }, 'Aman Sanoj contact email education GitHub'),
  entry({ title: 'Projects', href: '/projects/', kind: 'Page' }),
  entry({ title: 'Blog', href: '/blog/', kind: 'Page' }, 'writing articles posts'),
  entry({ title: 'Sitemap', href: '/sitemap/', kind: 'Page' }, 'site map index navigation'),
  ...projects.map(p => entry({ title: p.title, summary: p.summary, href: '/projects/' + p.slug + '/', kind: 'Project' },
    [p.category, p.kind, ...p.stack].join(' '), p.summary + ' ' + p.content)),
  ...posts.map(p => entry({ title: p.title, summary: p.summary, href: '/blog/' + p.slug + '/', kind: 'Post' },
    [p.topic, ...(p.tags ?? [])].join(' '), p.summary + ' ' + p.content)),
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
