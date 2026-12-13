import { useAtmosphere } from './useAtmosphere';
import { useOrbit } from './useOrbit';
import { ArrowLeft, ArrowRight, ArrowUpRight, GithubLogo, LinkedinLogo } from '@phosphor-icons/react';
import type { Project } from '../types';
import { VariableProximity } from './reactbits/VariableProximity';
import { MediaPreview, projectTransition } from './MediaPreview';

const sequence = ['cardputer-now-playing', 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];

export function Orbit({ projects }: { projects: Project[] }) {
  const slides = sequence.flatMap(slug => projects.filter(p => p.slug === slug && p.media));
  const light = useAtmosphere();
  const count = slides.length;
  const { index, track, dragged, move, handlers } = useOrbit(count);
  const current = slides[index];

  return <section className="orbit" aria-labelledby="name">
    <span className="orbit-light" aria-hidden="true" ref={light}/>
    <h1 id="name" aria-label="Aman Sanoj"><VariableProximity text="Aman Sanoj"/></h1>
    <p>I build web apps, Mac tools and small electronics projects.</p>
    <div className="orbit-links">
      <a href="/projects/">View projects <ArrowRight/></a>
      <a href="https://github.com/amansanoj" aria-label="GitHub"><GithubLogo weight="fill"/><span>GitHub</span></a>
      <a href="https://www.linkedin.com/in/amansanoj" aria-label="LinkedIn"><LinkedinLogo weight="fill"/><span>LinkedIn</span></a>
    </div>
    {current && <div id="projects" className="orbit-gallery" role="region" aria-roledescription="carousel" aria-label="Featured projects"
      onKeyDown={e => {
        if (e.key === 'Enter' && e.target === e.currentTarget.querySelector('.orbit-track')) {
          e.currentTarget.querySelector<HTMLAnchorElement>('.orbit-active')?.click();
          return;
        }
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
        if (e.target instanceof HTMLAnchorElement) e.currentTarget.querySelector<HTMLElement>('.orbit-track')?.focus();
      }}>
      <div className="orbit-track" tabIndex={0} role="group" aria-label="Browse projects with the arrow keys"
        ref={track} {...handlers}
        onClickCapture={e => {
          if (dragged.current && e.detail) { e.preventDefault(); e.stopPropagation(); }
        }}>
        {slides.map((project, i) => {
          const half = Math.floor(count / 2);
          const offset = (i - index + half + count) % count - half;
          const photo = <MediaPreview entry={project} variant="feature" sizes="(max-width: 700px) min(73vw, 49svh), (max-width: 900px) min(46vw, 49svh), min(35vw, 49svh, 500px)" eager={!offset}/>;
          return <div className="orbit-slide" key={project.slug} data-position={offset} inert={Math.abs(offset) > 1} onDragStart={e => e.preventDefault()}>
            <a href={`/projects/${project.slug}/`} tabIndex={offset ? -1 : 0}
              className={offset ? 'orbit-neighbor' : 'orbit-active'} style={projectTransition(project)}
              aria-label={offset ? 'Show ' + project.title : project.title}
              onClick={e => {
                if (offset && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault();
                  move(offset);
                }
              }}>{photo}</a>
          </div>;
        })}
      </div>
      <div className="orbit-controls">
        <button type="button" aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft/></button>
        <span aria-live="polite" aria-atomic="true"><a key={current.slug} href={`/projects/${current.slug}/`}>{current.title} <ArrowUpRight/></a></span>
        <button type="button" aria-label="Next project" onClick={() => move(1)}><ArrowRight/></button>
      </div>
    </div>}
  </section>;
}
