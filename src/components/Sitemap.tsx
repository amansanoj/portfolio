import type { Post, Project } from '../types';

export function Sitemap({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <section className="journal-page sitemap-page">
    <h1>Sitemap</h1>
    <p className="sitemap-intro">All published pages, projects and articles.</p>
    <div className="sitemap-columns">
      <section aria-labelledby="sitemap-pages">
        <h2 id="sitemap-pages">Pages</h2>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/about/">About</a></li>
          <li><a href="/projects/">Projects</a></li>
          <li><a href="/blog/">Blog</a></li>
          <li><a href="/sitemap/">Sitemap</a></li>
        </ul>
      </section>
      <section aria-labelledby="sitemap-projects">
        <h2 id="sitemap-projects">Projects</h2>
        <ul>{projects.map(project => <li key={project.slug}><a href={'/projects/' + project.slug + '/'}>{project.title}</a></li>)}</ul>
      </section>
      <section aria-labelledby="sitemap-articles">
        <h2 id="sitemap-articles">Articles</h2>
        <ul>{posts.map(post => <li key={post.slug}><a href={'/blog/' + post.slug + '/'}>{post.title}</a></li>)}</ul>
      </section>
    </div>
    <a className="sitemap-xml" href="/sitemap.xml">XML sitemap</a>
  </section>;
}
