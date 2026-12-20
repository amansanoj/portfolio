// Short print copy for Studio's two-line titles and supporting text.
// Keep full headlines and summaries in document metadata.
export const publicationCopy: Record<string, {title?: string; description?: string}> = {
  '/': {title: 'Aman Sanoj'},
  '/projects/macro-pad/': {description: 'Four mechanical keys and an ESP32 bring custom shortcuts to a Mac over Bluetooth.'},
  '/projects/tether/': {description: 'Watch videos together with shared playback controls, a queue and live chat.'},
  '/projects/neon-os/': {description: 'An ESP32 connects a Bluetooth RGB light to Apple Home and displays its settings on an OLED.'},
  '/projects/cardputer-now-playing/': {description: 'Album art, track information and Mac playback controls on a pocket-sized Cardputer.'},
  '/projects/gardenx/': {description: 'Advance orders and walk-up sales for fresh produce from our school farm.'},
  '/projects/falak-academy/': {description: 'A place for teachers to publish courses and students to track their progress.'},
  '/projects/terminal-portfolio/': {description: 'Explore my portfolio over SSH with a keyboard-driven interface built in Go.'},
  '/projects/sadu-studio/': {description: 'Design and commission Al Sadu-inspired textiles in this bilingual demo.'},
  '/blog/2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough/': {
    title: 'The eMudhra certificate compromise',
    description: 'Why updating my browser was only the first step for a self-hosted Cloudflare Tunnel.',
  },
  '/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/': {
    title: 'Reporting a CBSE portal vulnerability',
    description: 'How I disclosed an authorization flaw in post-result services and received recognition from CERT-In.',
  },
  '/blog/2026-07-02-building-clarityai/': {description: 'Our hackathon prototype turned complex documents into plain-language action lists.'},
  '/blog/2025-06-07-building-gardenx-for-a-school-farm/': {description: 'How we expanded a produce pre-order app to handle walk-up sales at our school.'},
};
