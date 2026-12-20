export type Page = { title: string; description: string };

export const pages = {
  '/': {
    title: 'Aman Sanoj',
    description: 'I build software, explore electronics and research cybersecurity.',
  },
  '/about/': {
    title: 'About',
    description: 'I built my first websites at 12. These days I’m just as likely to be wiring up a button for my Mac as I am to be working on a web app.',
  },
  '/projects/': {
    title: 'Projects',
    description: 'Hardware, web apps and tools for my Mac.',
  },
  '/blog/': {
    title: 'Blog',
    description: 'Notes on building software, testing hardware and reporting security flaws.',
  },
  '/sitemap/': {
    title: 'Sitemap',
    description: 'All published pages, projects and articles.',
  },
  '/404.html': {
    title: 'Page Not Found',
    description: 'This page may have moved or been removed.',
  },
} satisfies Record<string, Page>;

export const siteName = pages['/'].title;
export const listedPages = Object.entries(pages).filter(([href]) => href !== '/404.html');
