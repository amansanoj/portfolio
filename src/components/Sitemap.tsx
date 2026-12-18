import type { Post, Project } from '../types';

const pages = [
  ['/', 'Home'], ['/about/', 'About'], ['/projects/', 'Projects'],
  ['/blog/', 'Blog'], ['/sitemap/', 'Sitemap'],
];

export function Sitemap({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <section className="journal-page sitemap-page">
    <h1>Sitemap</h1>
    <p className="sitemap-intro">All published pages, projects and articles.</p>
    <div className="sitemap-columns">
      <section aria-labelledby="sitemap-pages">
        <h2 id="sitemap-pages">Pages <span>{pages.length}</span></h2>
        <ul>{pages.map(([href, title]) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
      </section>
      <section aria-labelledby="sitemap-projects">
        <h2 id="sitemap-projects">Projects <span>{projects.length}</span></h2>
        <ul>{projects.map(project => <li key={project.slug}><a href={'/projects/' + project.slug + '/'}>{project.title}</a></li>)}</ul>
      </section>
      <section aria-labelledby="sitemap-articles">
        <h2 id="sitemap-articles">Articles <span>{posts.length}</span></h2>
        <ul>{posts.map(post => <li key={post.slug}><a href={'/blog/' + post.slug + '/'}>{post.title}</a></li>)}</ul>
      </section>
    </div>
    <a className="sitemap-xml" href="/sitemap.xml">XML sitemap</a>
  </section>;
}
