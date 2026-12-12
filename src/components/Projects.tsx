import { useState } from 'react';
import { ScrollExpand } from './reactbits/ScrollExpand';
import type { Project } from '../types';
import { EntryNavigation } from './EntryNavigation';
import { HtmlContent } from './HtmlContent';
import { MediaPreview, projectTransition } from './MediaPreview';

const directorySizes = '(max-width: 650px) 100vw, (max-width: 1200px) 48vw, 560px';

export function ProjectDirectory({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<'index' | 'gallery'>('index');
  const [selectedSlug, setSelectedSlug] = useState(projects[0]?.slug);
  const selected = projects.find(project => project.slug === selectedSlug) || projects[0];
  return <section className="project-collection journal-page">
    <div className="collection-heading">
      <h1>Projects</h1>
      <p>Native apps, web services, and the hardware that connects them.</p>
    </div>
    <div className="collection-tools" role="group" aria-label="Project directory layout">
      <button type="button" aria-pressed={view === 'index'} onClick={() => setView('index')}>Index</button>
      <button type="button" aria-pressed={view === 'gallery'} onClick={() => setView('gallery')}>Gallery</button>
    </div>
    {view === 'index' && selected ? <div className="project-inspector">
      <ul className="project-register">
        {projects.map(project => <li className="post-entry" key={project.slug}
          data-selected={project.slug === selected.slug}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setSelectedSlug(project.slug); }}
          onFocus={() => setSelectedSlug(project.slug)}>
          <h2><a href={`/projects/${project.slug}/`}>{project.title}</a></h2>
          <span className="journal-meta">{project.kind}</span>
          <button type="button" aria-label={`Preview ${project.title}`} aria-pressed={project.slug === selected.slug}
            onClick={() => setSelectedSlug(project.slug)}>View</button>
        </li>)}
      </ul>
      <div className="project-inspector-preview" key={selected.slug}>
        {selected.media && <figure style={projectTransition(selected)}><MediaPreview entry={selected} enlarge eager sizes="(max-width:720px) 100vw, 49vw"/></figure>}
        <div>
          <p className="journal-meta">{selected.stack.join(' / ')}</p>
          <h3><a href={`/projects/${selected.slug}/`}>{selected.title}</a></h3>
          <p>{selected.summary}</p>
        </div>
      </div>
    </div> : <ul className="project-gallery">
      {projects.map((project, index) => <li key={project.slug} className="project-plate post-entry">
        {project.media && <figure>
          <MediaPreview entry={project} eager={index === 0} enlarge sizes={directorySizes}/>
        </figure>}
        <div className="project-plate-text">
          <p className="journal-meta">{project.kind}</p>
          <h2><a href={`/projects/${project.slug}/`}>{project.title}</a></h2>
          <p className="post-summary">{project.summary}</p>
          <p className="project-plate-stack">{project.stack.slice(0, 3).join(' / ')}</p>
        </div>
      </li>)}
    </ul>}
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
      {opening && <div className="case-introduction"><HtmlContent html={opening[1]} blog/></div>}
    </div>
    {project.media && <ScrollExpand><figure className="case-hero" style={projectTransition(project)}>
      <MediaPreview entry={project} variant="feature" enlarge eager sizes="(max-width: 1200px) 100vw, 1160px" className="project-cover"/>
    </figure></ScrollExpand>}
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
