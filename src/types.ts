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
  illustrated: boolean;
}

interface Entry {
  slug: string;
  title: string;
  content: string;
  summary: string;
  cover?: string;
  dimensions: { width: number; height: number; thumbnailWidth: number; thumbnailHeight: number } | null;
  media: EntryMedia;
}

export interface Post extends Entry {
  date: string;
  readingMinutes: number;
}

export interface Project extends Entry {
  kind: string;
  period: string;
  stack: string[];
  links: Array<{ label: string; url: string }>;
  order: number;
}
