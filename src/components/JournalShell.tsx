import { ArrowUp, ArrowUpRight } from '@phosphor-icons/react';
import { GlobalSearch } from './GlobalSearch';
import { CopyEmail, email } from './CopyAction';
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
      <span className="journal-monogram" aria-hidden="true">as<span>.</span></span>
      <span>Aman Sanoj</span>
    </a>
    <nav aria-label="Main navigation">
      {destinations.map(({ label, href }) => <a key={href} href={href}
        aria-current={path === href.slice(0, -1) || path.startsWith(href) ? 'page' : undefined}>
        <SplitText>{label}</SplitText>
      </a>)}
      <GlobalSearch/>
      <ThemeControl/>
    </nav>
  </header>;
}

export function ContactLinks() {
  return <>
    <CopyEmail/>
    <a href="https://github.com/amansanoj">GitHub <ArrowUpRight aria-hidden/></a>
    <a href="https://www.linkedin.com/in/amansanoj">LinkedIn <ArrowUpRight aria-hidden/></a>
  </>;
}

export function JournalFooter({ home }: { home: boolean }) {
  return <footer className="journal-footer">
    <span className="signature">© <span id="year">{new Date().getUTCFullYear()}</span> Aman Sanoj</span>
    {!home && <div className="footer-contact">
      <a href={'mailto:' + email}>{email}</a>
      <ContactLinks/>
    </div>}
    <a href="#top">Back to Top <ArrowUp aria-hidden/></a>
  </footer>;
}
