import type { CSSProperties } from 'react';
import type { Post, Project, ResponsiveImage } from '../types';
import { ViewableImage } from './ImageViewer';

interface MediaPreviewProps {
  entry: Post | Project;
  sizes: string;
  variant?: 'preview' | 'feature';
  className?: string;
  eager?: boolean;
  lazy?: boolean;
  enlarge?: boolean;
}

export function imageCandidates(base: string, { sources }: ResponsiveImage) {
  return sources.map(source => `${base}${source.file} ${source.width}w`).join(', ');
}

export function MediaPreview({ entry, sizes, variant = 'preview', className, eager, lazy, enlarge }: MediaPreviewProps) {
  if (!entry.media) return null;
  const base = `/${'date' in entry ? 'blog' : 'projects'}/${entry.slug}/`;
  const { width, height, sources } = entry.media[variant];
  const image = {
    src: base + sources[0].file,
    srcSet: imageCandidates(base, entry.media[variant]),
    sizes, width, height,
    alt: entry.media.alt,
    className: ['entry-cover', className].filter(Boolean).join(' '),
    loading: lazy ? 'lazy' as const : 'eager' as const,
    fetchPriority: eager ? 'high' as const : undefined,
    decoding: 'async' as const,
  };
  if (enlarge && entry.media.original) {
    return <ViewableImage thumbnail fullSrc={base + entry.media.original} {...image}/>;
  }
  return <img {...image}/>;
}

// Match only pictures of the same product across normal document navigations.
export function projectTransition(project: Project) {
  return { '--project-transition': `product-${project.slug}` } as CSSProperties;
}
