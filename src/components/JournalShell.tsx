import { AssemblyBench } from './Workbench';
import type { Post, Project } from '../types';
import { pages, siteName } from '../lib/pages';
import { ArrowUp, ArrowUpRight, DiceFive } from '@phosphor-icons/react';
import { FooterSearch, GlobalSearch } from './GlobalSearch';
import { email } from './CopyAction';
import { ThemeControl } from './ThemeControl';

const destinations = ['/about/', '/projects/', '/blog/'] as const;

export function JournalHeader({ path }: { path: string }) {
  return <header id="top" className="journal-header">
    <a className="home" href="/" aria-label={siteName+', home'}>
      <span className="monogram" aria-hidden="true"/><span className="wordmark">{siteName}</span>
    </a>
    <nav aria-label="Main navigation">
      {destinations.map(href => <a key={href} href={href}
        aria-current={path === href.slice(0, -1) || path.startsWith(href) ? 'page' : undefined}>
        {pages[href].title}
      </a>)}
    </nav>
    <div className="header-utilities">
      <ThemeControl/>
      <GlobalSearch/>
    </div>
  </header>;
}

export function JournalFooter({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  function surprise() {
    const choices = [
      ...projects.map(project => '/projects/' + project.slug + '/'),
      ...posts.map(post => '/blog/' + post.slug + '/'),
    ].filter(path => path !== location.pathname);
    location.assign(choices[Math.floor(Math.random() * choices.length)]);
  }

  return <footer id="contact" className="journal-footer">
    <div className="footer-main">
      <div className="footer-brand">
        <AssemblyBench/>
        <p>What are you building?</p>
        <a className="footer-name" href={'mailto:' + email}>{email} <ArrowUpRight aria-hidden/></a>
      </div>
      <nav className="footer-navigation" aria-label="Footer navigation">
        <div className="footer-column">
          <h2>Pages</h2>
          <ul>
            <li><a href="/">Home</a></li>
            {destinations.map(href => <li key={href}><a href={href}>{pages[href].title}</a></li>)}
          </ul>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <ul>
            <li><a href="/projects/?category=Hardware">Hardware</a></li>
            <li><a href="/projects/?category=Web">Web</a></li>
            <li><a href="/projects/?category=Tools">Tools</a></li>
            <li><a href="/blog/?topic=Security">Security</a></li>
          </ul>
        </div>
        <div className="footer-column">
          <h2>Elsewhere</h2>
          <ul>
            <li><a href="https://github.com/amansanoj">GitHub <ArrowUpRight aria-hidden/></a></li>
            <li><a href="https://www.linkedin.com/in/amansanoj">LinkedIn <ArrowUpRight aria-hidden/></a></li>
            <li><a href="https://brand.amansanoj.com/">Brand <ArrowUpRight aria-hidden/></a></li>
            <li><a href="https://studio.amansanoj.com/">Asset Studio <ArrowUpRight aria-hidden/></a></li>
          </ul>
        </div>
      </nav>
    </div>
    <div className="footer-tools">
      <FooterSearch/>
      <button type="button" onClick={surprise}><DiceFive size={18} aria-hidden/>Surprise me</button>
      <a href="/sitemap/">{pages['/sitemap/'].title}</a>
      <a href="#top">Back to top <ArrowUp aria-hidden/></a>
    </div>
    <div className="footer-meta">
      <span className="signature">© <span id="year">{new Date().getUTCFullYear()}</span> {siteName}</span>
      <a href="https://github.com/amansanoj/portfolio">View source <ArrowUpRight aria-hidden/></a>
    </div>
  </footer>;
}
