import { ArrowLeft, ArrowUpRight, Eye, List, SquaresFour } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { ScrollExpand } from './reactbits/ScrollExpand';
import type { Project } from '../types';
import { EntryNavigation } from './EntryNavigation';
import { HtmlContent } from './HtmlContent';
import { MediaPreview, projectTransition } from './MediaPreview';

import './projects.css';

const groups = ['All', 'Hardware', 'Web', 'Tools'] as const;
type Group = (typeof groups)[number];

// Keep the unfiltered archive complete when new projects are published.
function category(project: Project): Group {
  if (project.stack.some(item => item.startsWith('ESP32'))) return 'Hardware';
  if (/Web|Marketplace|Platform/.test(project.kind)) return 'Web';
  return 'Tools';
}

const directorySizes = '(max-width: 650px) 92vw, (max-width: 1304px) 45vw, 578px';
const featureSizes = '(max-width: 650px) 92vw, (max-width: 1304px) 50vw, 654px';

export function ProjectDirectory({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<'index' | 'gallery'>('index');
  const [selectedSlug, setSelectedSlug] = useState(projects[0]?.slug);
  const [group, setGroup] = useState<Group>('All');
  const preview = useRef<HTMLDivElement>(null);
  const visible = projects.filter(project => group === 'All' || category(project) === group);
  const selected = visible.find(project => project.slug === selectedSlug) || visible[0];

  function showPreview(project: Project) {
    setSelectedSlug(project.slug);
    if (matchMedia('(max-width: 720px)').matches) {
      preview.current?.focus({ preventScroll: true });
      preview.current?.scrollIntoView({ block: 'start' });
    }
  }

  return <section className="project-collection journal-page">
    <div className="collection-heading">
      <h1>Projects</h1>
      <p>Native apps, web services, and the hardware that connects them.</p>
    </div>
    <div className="project-options">
      <div className="collection-tools project-filters" role="group" aria-label="Filter projects">
        {groups.map(option => <button key={option} type="button" aria-pressed={group === option}
          onClick={() => setGroup(option)}>{option}</button>)}
      </div>
      <div className="collection-tools" role="group" aria-label="Project directory layout">
        <button type="button" aria-pressed={view === 'index'} onClick={() => setView('index')}><List aria-hidden/>Index</button>
        <button type="button" aria-pressed={view === 'gallery'} onClick={() => setView('gallery')}><SquaresFour aria-hidden/>Gallery</button>
      </div>
    </div>
    {view === 'index' && selected ? <div className="project-inspector">
      <ul className="project-register">
        {visible.map((project, index) => <li className="post-entry" key={project.slug}
          data-selected={project.slug === selected.slug}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setSelectedSlug(project.slug); }}
          onFocus={event => {
            // A touch must land before the preview above the list changes height.
            if (event.target.matches(':focus-visible')) setSelectedSlug(project.slug);
          }}>
          <span className="project-number" aria-hidden>{String(index + 1).padStart(2, '0')}</span>
          <h2><a href={`/projects/${project.slug}/`}>{project.title}</a></h2>
          <span className="journal-meta">{project.kind}</span>
          <button type="button" aria-controls="project-preview" aria-label={`Preview ${project.title}`} aria-pressed={project.slug === selected.slug}
            onClick={() => showPreview(project)}><Eye aria-hidden size={21}/></button>
        </li>)}
      </ul>
      <div id="project-preview" className="project-inspector-preview" ref={preview} tabIndex={-1}>
        <div className="project-reveal" key={selected.slug}>
          {selected.media && <figure style={projectTransition(selected)}><MediaPreview entry={selected} enlarge eager sizes="(max-width: 720px) 92vw, (max-width: 1304px) 50vw, 654px"/></figure>}
          <p className="journal-meta">{selected.stack.join(' / ')}</p>
          <h3><a href={`/projects/${selected.slug}/`}>{selected.title} <ArrowUpRight aria-hidden/></a></h3>
          <p>{selected.summary}</p>
        </div>
      </div>
    </div> : <ul className="project-gallery">
      {visible.map((project, index) => <li key={project.slug} className="project-plate post-entry">
        {project.media && <figure style={projectTransition(project)}>
          <MediaPreview entry={project} eager={index === 0} enlarge sizes={index === 0 ? featureSizes : directorySizes}/>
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
      <a className="journal-back" href="/projects/"><ArrowLeft aria-hidden/> All Projects</a>
      <p className="journal-meta">{project.kind}</p>
      <h1>{project.title}</h1>
      {opening && <div className="case-introduction"><HtmlContent html={opening[1]} blog/></div>}
    </div>
    {project.media && <ScrollExpand><figure className="case-hero" style={projectTransition(project)}>
      <MediaPreview entry={project} variant="feature" enlarge eager sizes="(max-width: 1304px) 92vw, 1200px" className="project-cover"/>
    </figure></ScrollExpand>}
    <div className="case-layout">
      <aside className="case-facts" aria-label="Project details">
        <dl>
          {project.period && <><dt>Period</dt><dd>{project.period}</dd></>}
          {project.stack.length > 0 && <><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></>}
          {project.links.length > 0 && <><dt>Resources</dt><dd className="project-resources">{project.links.map(link => <a key={link.url} href={link.url}>{link.label} <ArrowUpRight aria-hidden/></a>)}</dd></>}
        </dl>
      </aside>
      <div className="post-body project-body"><HtmlContent html={body} blog/></div>
    </div>
    <EntryNavigation entries={projects} slug={project.slug} section="projects"/>
  </article>;
}
