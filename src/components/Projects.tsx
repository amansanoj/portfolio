import type { Project } from '../types';
import { EntryNavigation } from './EntryNavigation';
import { HtmlContent } from './HtmlContent';
import { MediaPreview } from './MediaPreview';

const directorySizes = '(max-width: 650px) 100vw, (max-width: 1200px) 48vw, 560px';

export function ProjectDirectory({ projects }: { projects: Project[] }) {
  return <section className="project-collection journal-page">
    <div className="collection-heading">
      <h1>Projects</h1>
      <p>Native apps, web services, and the hardware that connects them.</p>
    </div>
    <ul className="project-gallery">
      {projects.map((project, index) => <li key={project.slug} className="project-plate post-entry">
        <figure>
          <MediaPreview entry={project} eager={index === 0} enlarge sizes={directorySizes}/>
        </figure>
        <div className="project-plate-text">
          <p className="journal-meta">{project.kind}</p>
          <h2><a href={`/projects/${project.slug}/`}>{project.title}</a></h2>
          <p className="post-summary">{project.summary}</p>
          <p className="project-plate-stack">{project.stack.slice(0, 3).join(' / ')}</p>
        </div>
      </li>)}
    </ul>
  </section>;
}

export function ProjectPage({ project, projects }: { project: Project; projects: Project[] }) {
  const opening = project.content.match(/^\s*(<p>[\s\S]*?<\/p>)/);
  const body = opening ? project.content.slice(opening[0].length) : project.content;
  return <article className="case-study journal-page">
    <div className="case-heading">
      <a className="journal-back" href="/projects/">All Projects</a>
      <p className="journal-meta">{project.kind}</p>
      <h1>{project.title}</h1>
      {opening && <div className="case-introduction"><HtmlContent html={opening[1]} highlight={false}/></div>}
    </div>
    <figure className="case-hero">
      <MediaPreview entry={project} variant="feature" enlarge eager sizes="(max-width: 1200px) 100vw, 1160px" className="project-cover"/>
    </figure>
    <div className="case-layout">
      <aside className="case-facts" aria-label="Project details">
        <dl>
          {project.period && <><dt>Period</dt><dd>{project.period}</dd></>}
          {project.stack.length > 0 && <><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></>}
          {project.links.length > 0 && <><dt>Resources</dt><dd className="project-resources">{project.links.map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</dd></>}
        </dl>
      </aside>
      <div className="post-body project-body"><HtmlContent html={body} blog/></div>
    </div>
    <EntryNavigation entries={projects} slug={project.slug} section="projects"/>
  </article>;
}
