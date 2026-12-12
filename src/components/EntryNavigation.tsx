import { ArrowLeft } from '@phosphor-icons/react';
import type { Post, Project } from '../types';
import { MediaPreview, projectTransition } from './MediaPreview';

type Section = 'projects' | 'blog';

export function CollectionBackLink({ section }: { section: Section }) {
  return <a className="journal-back" href={`/${section}/`}>
    <ArrowLeft aria-hidden/> {section === 'projects' ? 'All Projects' : 'All Posts'}
  </a>;
}

export function EntryNavigation({ entries, slug, section }: {
  entries: Array<Project | Post>;
  slug: string;
  section: Section;
}) {
  const index = entries.findIndex(entry => entry.slug === slug);
  const project = section === 'projects';
  const labels = project ? ['Previous project', 'Next project'] : ['Newer article', 'Older article'];
  return <nav className={project ? 'more-projects' : 'entry-navigation'} aria-label={project ? 'Project navigation' : 'Post navigation'}>
    {project && <CollectionBackLink section={section}/>}
    {[entries[index - 1], entries[index + 1]].map((entry, direction) => entry && (
      <a key={entry.slug} className={project ? 'neighbor' : undefined} href={`/${section}/${entry.slug}/`}>
        {'kind' in entry && entry.media && <span aria-hidden style={projectTransition(entry)}>
          <MediaPreview entry={entry} sizes="(max-width: 720px) 24vw, 150px"/>
        </span>}
        {project ? <span><small>{labels[direction]}</small>{entry.title}</span>
          : <><span>{labels[direction]}</span>{entry.title}</>}
      </a>
    ))}
  </nav>;
}
