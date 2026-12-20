// Studio print copy is independent of the page title and search snippet.
type PublicationCopy = { title: string; description: string };
export const publicationCopy: Partial<Record<string, PublicationCopy>> = {
  '/': {
    title: 'Aman Sanoj',
    description: 'Software I build, circuits I wire and security flaws I investigate.',
  },
  '/about/': {
    title: 'About',
    description: 'From building websites at twelve to wiring up my own hardware.',
  },
  '/projects/': {
    title: 'Projects',
    description: 'From a four-key Mac controller to a watch party in the browser.',
  },
  '/blog/': {
    title: 'Blog',
    description: 'Field notes on building devices, writing software and reporting security flaws.',
  },
  '/sitemap/': {
    title: 'Sitemap',
    description: 'A guide to the gallery, case studies and articles.',
  },
  '/404.html': {
    title: 'Page Not Found',
    description: 'Try the project gallery or browse the latest writing.',
  },
  '/projects/macro-pad/': {
    title: 'Macro Pad',
    description: 'A Bluetooth keypad puts four Mac shortcuts at my fingertips.',
  },
  '/projects/tether/': {
    title: 'Tether',
    description: 'Watch videos together with shared playback controls and live chat.',
  },
  '/projects/neon-os/': {
    title: 'NeonOS',
    description: 'How an ESP32 connects Apple Home to a Bluetooth light.',
  },
  '/projects/cardputer-now-playing/': {
    title: 'Cardputer Now Playing',
    description: 'Album art and Mac playback controls on a pocket computer.',
  },
  '/projects/gardenx/': {
    title: 'GardenX',
    description: 'Preorders and walk-up sales for fresh produce from our school farm.',
  },
  '/projects/falak-academy/': {
    title: 'Falak Academy',
    description: 'A place for teachers to share courses and students to follow lessons.',
  },
  '/projects/terminal-portfolio/': {
    title: 'Terminal Portfolio',
    description: 'A keyboard tour of my work, built in Go and served over SSH.',
  },
  '/projects/sadu-studio/': {
    title: 'Sadu Studio',
    description: 'A bilingual design tool for textiles inspired by Al Sadu.',
  },
  '/blog/2025-06-07-building-gardenx-for-a-school-farm/': {
    title: 'Building GardenX for a School Farm',
    description: 'How we added walk-up sales to a produce preorder app.',
  },
  '/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/': {
    title: 'A Security Flaw in the CBSE Portal',
    description: 'How I reported an authorization flaw in exam services to CERT-In.',
  },
  '/blog/2026-07-02-building-clarityai/': {
    title: 'ClarityAI at the USAII Hackathon',
    description: 'Our prototype turned dense documents into step-by-step action lists.',
  },
  '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/': {
    title: 'eMudhra and My Home Server',
    description: 'What a certificate compromise meant for my Cloudflare Tunnel.',
  },
};
