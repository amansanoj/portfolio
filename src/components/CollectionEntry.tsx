import { ArrowRight } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import type { Post, Project } from '../types';
import { MediaPreview, projectTransition } from './MediaPreview';

export function EntryTitle({ title, href, indicator = true, level = 2 }: {
  title: string; href: string; indicator?: boolean; level?: 2 | 3;
}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return <Heading><a className="collection-entry-link" href={href}>
    {title}{indicator && <> <ArrowRight aria-hidden/></>}
  </a></Heading>;
}

export function EntrySummary({ children }: { children: ReactNode }) {
  return <p className="post-summary">{children}</p>;
}

export function EntryMetadata({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`journal-meta ${className}`.trim()}>{children}</div>;
}

export function EntryThumbnail({ entry, sizes, eager, compact = false }: {
  entry: Post | Project; sizes: string; eager?: boolean; compact?: boolean;
}) {
  if (!entry.media) return null;
  return <figure className="entry-frame" style={'kind' in entry ? projectTransition(entry) : undefined}>
    <MediaPreview entry={entry} sizes={sizes} eager={eager} lazy={compact} enlarge={!compact}/>
  </figure>;
}

export function MetadataLink({ section, field, value, children }: {
  section: 'projects' | 'blog';
  field: 'topic' | 'tag' | 'category' | 'tech';
  value: string;
  children?: ReactNode;
}) {
  return <a className="metadata-link" href={`/${section}/?${new URLSearchParams({ [field]: value })}`}>
    {children ?? value}
  </a>;
}

export function MetadataLinks({ section, items }: {
  section: 'projects' | 'blog';
  items: { field: 'topic' | 'tag' | 'category' | 'tech'; value: string }[];
}) {
  return items.map(({ field, value }, index) => <span key={`${field}:${value}`}>
    {index > 0 && <span aria-hidden> · </span>}
    <MetadataLink section={section} field={field} value={value}/>
  </span>);
}
