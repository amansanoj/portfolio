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
    <a className="home" href="/" aria-label="Aman Sanoj, home">Aman Sanoj</a>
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

function SocialLinks() {
  return <>
    <a href="https://github.com/amansanoj">GitHub <ArrowUpRight aria-hidden/></a>
    <a href="https://www.linkedin.com/in/amansanoj">LinkedIn <ArrowUpRight aria-hidden/></a>
  </>;
}

export function ContactLinks() {
  return <><CopyEmail/><SocialLinks/></>;
}

export function JournalFooter({ home }: { home: boolean }) {
  return <footer className="journal-footer">
    {!home && <div className="footer-contact">
      <div className="footer-address">
        <span className="footer-label">Contact</span>
        <div className="footer-email-row">
          <a className="footer-email" href={'mailto:' + email}>{email}</a>
          <CopyEmail compact/>
        </div>
      </div>
      <div className="footer-socials" role="group" aria-label="Social profiles"><SocialLinks/></div>
    </div>}
    <div className="footer-meta">
      <span className="signature">© <span id="year">{new Date().getUTCFullYear()}</span> Aman Sanoj</span>
      <a className="footer-top" href="#top">Back to top <ArrowUp aria-hidden/></a>
    </div>
  </footer>;
}
