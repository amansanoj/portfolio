import { ArrowUp, ArrowUpRight } from '@phosphor-icons/react';
import { FooterSearch, GlobalSearch } from './GlobalSearch';
import { email } from './CopyAction';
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

export function JournalFooter() {
  return <footer id="contact" className="journal-footer">
    <div className="footer-main">
      <div className="footer-brand">
        <a className="footer-name" href="/">Aman Sanoj</a>
        <p>Software, electronics and cybersecurity.</p>
        <a className="footer-email" href={'mailto:' + email}>{email} <ArrowUpRight aria-hidden/></a>
        <FooterSearch/>
      </div>
      <nav className="footer-navigation" aria-label="Footer navigation">
        <div className="footer-column">
          <h2>Navigate</h2>
          <ul>
            <li><a href="/">Home</a></li>
            {destinations.map(({label,href}) => <li key={href}><a href={href}>{label}</a></li>)}
          </ul>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <ul>
            <li><a href="/projects/?category=Hardware">Hardware projects</a></li>
            <li><a href="/projects/?category=Web">Web projects</a></li>
            <li><a href="/projects/?category=Tools">Developer tools</a></li>
            <li><a href="/blog/?topic=Security">Security articles</a></li>
            <li><a href="/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/">CERT-In disclosure</a></li>
          </ul>
        </div>
        <div className="footer-column">
          <h2>Connect</h2>
          <ul>
            <li><a href="https://github.com/amansanoj">GitHub <ArrowUpRight aria-hidden/></a></li>
            <li><a href="https://www.linkedin.com/in/amansanoj">LinkedIn <ArrowUpRight aria-hidden/></a></li>
          </ul>
        </div>
      </nav>
    </div>
    <div className="footer-meta">
      <span className="signature">© <span id="year">{new Date().getUTCFullYear()}</span> Aman Sanoj</span>
      <div className="footer-utilities">
        <a href="/sitemap/">Sitemap</a>
        <a className="footer-top" href="#top">Back to top <ArrowUp aria-hidden/></a>
      </div>
    </div>
  </footer>;
}
