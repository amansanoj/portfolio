import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, List, SquaresFour } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { projectCategories, type Project } from '../types';
import { HtmlContent } from './HtmlContent';
import { imageCandidates, MediaPreview, projectTransition } from './MediaPreview';
import './projects.css';

const groups = ['All', ...projectCategories] as const;
const sizes = '(max-width: 720px) 92vw, (max-width: 1304px) 50vw, 654px';
const path = (project: Project) => `/projects/${project.slug}/`;

function Plate({ project, eager }: { project: Project; eager: boolean }) {
  return <li className="project-plate post-entry">
    {project.media && <figure style={projectTransition(project)}>
      <MediaPreview entry={project} eager={eager} enlarge sizes={sizes}/>
    </figure>}
    <div className="project-plate-text">
      <p className="journal-meta">{project.kind}</p>
      <h2><a href={path(project)}>{project.title} <ArrowUpRight aria-hidden/></a></h2>
      <p className="post-summary">{project.summary}</p>
      <p className="project-plate-stack">{project.stack.slice(0, 3).join(' · ')}</p>
    </div>
  </li>;
}

function Index({ projects }: { projects: Project[] }) {
  const [selected, select] = useState(projects[0]);
  const [preview, show] = useState(projects[0]);
  const request = useRef(0);

  const register = useRef<HTMLUListElement>(null);

  // The highlight follows wrapped titles and changes in font metrics.
  useEffect(() => {
    const list = register.current;
    const row = list?.querySelector<HTMLElement>('li[data-selected=true]');
    if (!list || !row || !window.ResizeObserver) return;
    const measure = () => {
      list.style.setProperty('--row-y', row.offsetTop + 'px');
      list.style.setProperty('--row-height', row.offsetHeight + 'px');
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    resize.observe(row);
    return () => resize.disconnect();
  }, [selected]);

  function inspect(project: Project) {
    if (matchMedia('(max-width: 720px)').matches) return;
    const ticket = ++request.current;
    select(project);
    if (project === preview || !project.media) return show(project);
    // Keep the current picture and copy together until the responsive candidate is ready.
    const image = new Image();
    image.sizes = sizes;
    image.srcset = imageCandidates(path(project), project.media.preview);
    image.decode().then(() => {
      if (request.current === ticket) show(project);
    }).catch(() => {
      if (request.current === ticket) show({...project, media: null});
    });
  }

  if (!selected) return null;
  return <div className="project-inspector">
    <ul className="project-register" ref={register}>
      {projects.map(project => <li className="post-entry" key={project.slug}
        data-selected={project === selected}
        onPointerEnter={event => { if (event.pointerType === 'mouse') inspect(project); }}
        onFocus={event => { if (event.target.matches(':focus-visible')) inspect(project); }}>
        <h2><a href={path(project)}>{project.title}</a></h2>
        <span className="journal-meta">{project.kind}</span>
        <button type="button" aria-controls="project-preview" aria-label={`Preview ${project.title}`}
          aria-pressed={project === selected} onClick={() => inspect(project)}><Eye aria-hidden size={21}/></button>
        <div className="compact-preview">
          {project.media && <figure style={projectTransition(project)}>
            <MediaPreview entry={project} sizes="30vw"/>
          </figure>}
          <p>{project.summary.match(/^.*?[.!?](?= |$)/)?.[0] ?? project.summary}</p>
        </div>
      </li>)}
    </ul>
    <div id="project-preview" className="project-inspector-preview">
      <div className="project-reveal" key={preview.slug}>
        {preview.media && <figure style={projectTransition(preview)}>
          <MediaPreview entry={preview} enlarge sizes="(max-width: 720px) 30vw, (max-width: 1304px) 50vw, 654px"/>
        </figure>}
        <p className="journal-meta">{preview.stack.join(' · ')}</p>
        <h3><a href={path(preview)}>{preview.title} <ArrowUpRight aria-hidden/></a></h3>
        <p>{preview.summary}</p>
      </div>
    </div>
  </div>;
}

export function ProjectDirectory({ projects }: { projects: Project[] }) {
  const [gallery, setGallery] = useState(false);
  const [group, setGroup] = useState<(typeof groups)[number]>('All');
  const visible = projects.filter(project => group === 'All' || project.category === group);
  return <section className="project-collection journal-page">
    <div className="collection-heading">
      <h1>Projects</h1>
      <div className="collection-tools" role="group" aria-label="Project directory layout">
        <button type="button" aria-pressed={!gallery} onClick={() => setGallery(false)}><List aria-hidden/>Index</button>
        <button type="button" aria-pressed={gallery} onClick={() => setGallery(true)}><SquaresFour aria-hidden/>Gallery</button>
      </div>
    </div>
    <div className="collection-tools project-filters" role="group" aria-label="Filter projects">
      {groups.map(option => <button key={option} type="button" aria-pressed={group === option}
        onClick={() => setGroup(option)}>{option}</button>)}
    </div>
    {gallery ? <ul className="project-gallery">
      {visible.map((project,index) => <Plate project={project} eager={!index} key={project.slug}/>)}
    </ul> : <Index key={group} projects={visible}/>}
  </section>;
}

function ContinueReading({ project, projects }: { project: Project; projects: Project[] }) {
  const index = projects.indexOf(project);
  return <nav className="more-projects" aria-label="Project navigation">
    <a className="journal-back" href="/projects/"><ArrowLeft aria-hidden/> All Projects</a>
    {[projects[index-1], projects[index+1]].map((item,i) => item &&
      <a key={item.slug} className="neighbor" href={path(item)}>
        {item.media && <span aria-hidden style={projectTransition(item)}>
          <MediaPreview entry={item} sizes="(max-width: 720px) 24vw, 150px"/>
        </span>}
        <span><small>{i ? 'Next' : 'Previous'} project</small>{item.title}</span>
      </a>)}
  </nav>;
}

export function ProjectPage({ project, projects }: { project: Project; projects: Project[] }) {
  const opening = project.content.match(/^\s*(<p>[\s\S]*?<\/p>)/);
  const body = opening ? project.content.slice(opening[0].length) : project.content;
  return <article className="case-study journal-page">
    <a className="journal-back" href="/projects/"><ArrowLeft aria-hidden/> All Projects</a>
    <div className="product" data-category={project.category}>
      <div className="identity">
        <p className="journal-meta">{[project.kind, project.period].filter(Boolean).join(' · ')}</p>
        <h1>{project.title}</h1>
        {opening && <div className="case-introduction"><HtmlContent html={opening[1]} blog/></div>}
        {!!project.links.length && <div className="project-resources">
          {project.links.map(link => <a key={link.url} href={link.url}>{link.label} {link.url.startsWith('/') ? <ArrowRight aria-hidden/> : <ArrowUpRight aria-hidden/>}</a>)}
        </div>}
        {!!project.stack.length && <ul className="stack" aria-label="Built with">
          {project.stack.map(item => <li key={item}>{item}</li>)}
        </ul>}
      </div>
      {project.media && <figure className="case-hero" style={projectTransition(project)}>
        <MediaPreview entry={project} variant="feature" enlarge eager sizes="(max-width: 959px) 92vw, (max-width: 1304px) 50vw, 654px" className="project-cover"/>
      </figure>}
    </div>
    <div className="post-body project-body"><HtmlContent html={body} blog/></div>
    <ContinueReading project={project} projects={projects}/>
  </article>;
}
