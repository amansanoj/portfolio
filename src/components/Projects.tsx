import { EntryMetadata, EntrySummary, EntryThumbnail, EntryTitle, MetadataLink, MetadataLinks } from './CollectionEntry';
import { ArrowRight, ArrowUpRight, Eye } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { projectCategories, type Project } from '../types';
import { CollectionBackLink, EntryNavigation } from './EntryNavigation';
import { ShareLink } from './CopyAction';
import type { HtmlContent as Renderer } from './HtmlContent';
import { imageCandidates, MediaPreview, projectTransition } from './MediaPreview';
import { Collection, compareDate, facet, titleSort, useCollection, type CollectionControl } from './Collection';
import './projects.css';

const sizes = '(max-width: 720px) 89vw, min(44vw, 600px)';
const path = (project: Project) => `/projects/${project.slug}/`;

function ProjectKind({ project }: { project: Project }) {
  return <>
    {project.category && <MetadataLink section="projects" field="category" value={project.category}/>}
    {project.category && project.kind && ' · '}
    {project.kind}
  </>;
}

const updatedFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

function Updated({ project }: { project: Project }) {
  if (!project.lastUpdated) return null;
  return <time dateTime={project.lastUpdated}>Updated <span>{updatedFormat.format(new Date(project.lastUpdated))}</span></time>;
}

function Technologies({ stack }: { stack: string[] }) {
  return <MetadataLinks section="projects" items={stack.map(value => ({ field: 'tech', value }))}/>;
}

function Plate({ project, eager }: { project: Project; eager: boolean }) {
  return <li className="project-plate post-entry">
    <EntryThumbnail entry={project} eager={eager} sizes={sizes}/>
    <div className="project-plate-text">
      <EntryMetadata className="project-facts"><span><ProjectKind project={project}/></span><Updated project={project}/></EntryMetadata>
      <EntryTitle href={path(project)} title={project.title}/>
      <EntrySummary>{project.summary}</EntrySummary>
      <p className="project-plate-stack"><Technologies stack={project.stack.slice(0, 3)}/></p>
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
    if (matchMedia('(max-width: 839px)').matches) return;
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
        <EntryTitle href={path(project)} title={project.title} indicator={false}/>
        <span className="journal-meta"><ProjectKind project={project}/></span>
        <Updated project={project}/>
        <button type="button" aria-controls="project-preview" aria-label={`Preview ${project.title}`}
          aria-pressed={project === selected} onClick={() => inspect(project)}><Eye aria-hidden size={21}/></button>
        <div className="compact-preview">
          <EntryThumbnail entry={project} sizes="min(28vw, 176px)" compact/>
          <p>{project.directorySummary ?? project.summary.match(/^.*?[.!?](?= |$)/)?.[0] ?? project.summary}</p>
        </div>
      </li>)}
    </ul>
    <div id="project-preview" className="project-inspector-preview">
      <div className="project-reveal" key={preview.slug}>
        <EntryThumbnail entry={preview} sizes="min(43vw, 588px)"/>
        <EntryMetadata><Technologies stack={preview.stack}/></EntryMetadata>
        <EntryTitle level={3} href={path(preview)} title={preview.title}/>
        <p>{preview.summary}</p>
      </div>
    </div>
  </div>;
}

export function ProjectDirectory({ projects }: { projects: Project[] }) {
  const view: CollectionControl = { key: 'view', label: 'Project directory layout', segmented: true,
    options: [{value: 'index', label: 'Index'}, {value: 'gallery', label: 'Gallery'}] };
  const dates = [{value: 'newest', label: 'Recently updated'}, {value: 'oldest', label: 'Least recently updated'}];
  const controls = [
    facet('category', 'Category', [...projectCategories], 'All categories'),
    facet('tech', 'Technology', [...new Set(projects.flatMap(project => project.stack))].sort((a, b) => a.localeCompare(b))),
    { key: 'sort', label: 'Sort', options: [{value: 'default', label: 'Curated'}, ...titleSort, ...dates] },
    view,
  ];
  const model = useCollection(projects, controls,
    (project, state) => (!state.get('category') || project.category === state.get('category')) &&
      (!state.get('tech') || project.stack.includes(state.get('tech')!)),
    project => [project.summary, project.directorySummary ?? '', project.kind, project.category ?? '', project.period, ...project.stack],
    (a, b, order) => compareDate(a.lastUpdated, b.lastUpdated, order));
  const { results } = model;
  const gallery = model.value(view) === 'gallery';
  return <section className="project-collection journal-page">
    <Collection title="Projects" introduction="Hardware, web applications and tools I’ve built." noun="project" controls={controls} model={model}>
      {gallery ? <ul className="project-gallery">
        {results.map((project, index) => <Plate project={project} eager={!index} key={project.slug}/>)}
      </ul> : <Index projects={results}/>}
    </Collection>
  </section>;
}

export function ProjectPage({ project, projects, HtmlContent }: { HtmlContent: typeof Renderer; project: Project; projects: Project[] }) {
  const opening = project.content.match(/^\s*(<p>[\s\S]*?<\/p>)/);
  const body = opening ? project.content.slice(opening[0].length) : project.content;
  return <article className="case-study journal-page">
    <div className="entry-actions"><CollectionBackLink section="projects"/><ShareLink/></div>
    <div className="product">
      <div className="identity">
        <EntryMetadata className="project-facts">
          <span><ProjectKind project={project}/>{project.period && ` · ${project.period}`}</span>
          <Updated project={project}/>
        </EntryMetadata>
        <h1>{project.title}</h1>
      </div>
      <div className="case-description">
        {opening && <div className="case-introduction"><HtmlContent html={opening[1]} variant="opening"/></div>}
        {!!project.links.length && <div className="project-resources">
          {project.links.map(link => <a key={link.url} href={link.url}>{link.label} {link.url.startsWith('/') ? <ArrowRight aria-hidden/> : <ArrowUpRight aria-hidden/>}</a>)}
        </div>}
        {!!project.stack.length && <ul className="stack" aria-label="Built with">
          {project.stack.map(item => <li key={item}><MetadataLink section="projects" field="tech" value={item}/></li>)}
        </ul>}
      </div>
      {project.media && <figure className="case-hero" style={projectTransition(project)}>
        <MediaPreview entry={project} variant="feature" enlarge eager sizes="(max-width: 959px) 89vw, min(50vw, 660px)" className="project-cover"/>
      </figure>}
    </div>
    <HtmlContent html={body} variant="project"/>
    <EntryNavigation entries={projects} slug={project.slug} section="projects"/>
  </article>;
}
