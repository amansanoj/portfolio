import { SplitText } from './reactbits/TextEffects';
import { ThemeControl } from './ThemeControl';

const destinations = [
  { label: 'About', href: '/about/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Blog', href: '/blog/' },
];

export function JournalHeader({ path }: { path: string }) {
  return <header id="top" className="journal-header">
    <a className="home" href="/" aria-label="as. Aman Sanoj, home">
      <span className="journal-monogram" aria-hidden="true">as.</span>
      <span>Aman Sanoj</span>
    </a>
    <nav aria-label="Main navigation">
      {destinations.map(({ label, href }) => <a key={href} href={href}
        aria-current={path === href.slice(0, -1) || path.startsWith(href) ? 'page' : undefined}>
        <SplitText>{label}</SplitText>
      </a>)}
      <ThemeControl/>
    </nav>
  </header>;
}

export function JournalFooter({ home }: { home: boolean }) {
  return <footer className="journal-footer">
    <span>© <span id="year">{new Date().getUTCFullYear()}</span> Aman Sanoj</span>
    {!home && <a href="mailto:me@amansanoj.com">me@amansanoj.com</a>}
    <a href="#top">Back to Top</a>
  </footer>;
}
