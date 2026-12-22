import { listedPages, siteName, type Page } from './pages';
import { posts, projects } from './content';
import { searchTerms, searchableText } from './search-terms';

export type Destination = Page & { href: string; kind: string };

// Reuse the public content already bundled with the page. Build the index on
// first use so browsing the page does not pay the normalization cost.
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

function buildIndex() {
  return [
    ...listedPages.map(([href, page]) => entry({ ...page, href, kind: 'Page' }, keywords[href])),
    ...projects.map(p => entry({ title: p.title, description: p.description, href: '/projects/' + p.slug + '/', kind: 'Project' },
      [p.category, p.kind, ...p.stack].join(' '), p.content)),
    ...posts.map(p => entry({ title: p.title, description: p.description, href: '/blog/' + p.slug + '/', kind: 'Post' },
      [p.slug.replaceAll('-', ' '), p.topic, ...(p.tags ?? [])].join(' '), p.content)),
  ];
}

let index: ReturnType<typeof buildIndex> | undefined;

export function search(query: string) {
  const entries = index ??= buildIndex();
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
