import type { Page } from './lib/pages';

export interface ResponsiveImage {
  width: number;
  height: number;
  sources: Array<{ file: string; width: number }>;
}

export interface EntryMedia {
  alt: string;
  preview: ResponsiveImage;
  feature: ResponsiveImage;
  original?: string;
}

interface Entry extends Page {
  slug: string;
  content: string;
  cover?: string;
  dimensions: { width: number; height: number; thumbnailWidth: number; thumbnailHeight: number } | null;
  media: EntryMedia | null;
}

export interface Post extends Entry {
  date: string;
  topic?: string;
  tags?: string[];
  readingMinutes: number;
}

export const projectCategories = ['Hardware', 'Web', 'Tools'] as const;

export interface Project extends Entry {
  category?: typeof projectCategories[number];
  kind: string;
  period: string;
  completed?: string;
  lastUpdated?: string;
  stack: string[];
  links: Array<{ label: string; url: string }>;
  order: number;
}
