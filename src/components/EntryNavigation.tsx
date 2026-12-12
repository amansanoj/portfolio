import type { Post, Project } from '../types';

interface EntryNavigationProps {
  entries: Array<Project | Post>;
  slug: string;
  section: 'projects' | 'blog';
}

export function EntryNavigation({ entries, slug, section }: EntryNavigationProps) {
  const index = entries.findIndex(entry => entry.slug === slug);
  const previous = entries[index - 1];
  const next = entries[index + 1];
  const project = section === 'projects';
  return <nav className="entry-navigation" aria-label={project ? 'Project navigation' : 'Post navigation'}>
    {previous && <a href={`/${section}/${previous.slug}/`}>
      <span>{project ? 'Previous project' : 'Newer article'}</span>{previous.title}
    </a>}
    {next && <a href={`/${section}/${next.slug}/`}>
      <span>{project ? 'Next project' : 'Older article'}</span>{next.title}
    </a>}
  </nav>;
}
