import { pages } from '../lib/pages';
import { SocialIcon } from './SocialIcon';
import { useOrbit } from './useOrbit';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import type { Project } from '../types';
import { VariableProximity } from './reactbits/VariableProximity';
import { MediaPreview, projectTransition } from './MediaPreview';

const sequence = ['cardputer-now-playing', 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];

export function Orbit({ projects }: { projects: Project[] }) {
  const slides = sequence.flatMap(slug => projects.filter(p => p.slug === slug && p.media));
  const count = slides.length;
  const { index, track, dragged, move, handlers } = useOrbit(count);
  const current = slides[index];

  return <section className="orbit" aria-labelledby="name">
    <div className="orbit-intro">
      <h1 id="name" aria-label={pages['/'].title}><VariableProximity text={pages['/'].title}/></h1>
      <div className="orbit-profile">
        <p>{pages['/'].description}</p>
        <div className="orbit-links">
          <a className="primary-action" href="/projects/">View projects <ArrowRight/></a>
          <a href="https://github.com/amansanoj" aria-label="GitHub"><SocialIcon network="github"/><span>GitHub</span></a>
          <a href="https://www.linkedin.com/in/amansanoj" aria-label="LinkedIn"><SocialIcon network="linkedin"/><span>LinkedIn</span></a>
        </div>
      </div>
    </div>
    {current && <div id="projects" className="orbit-gallery" role="region" aria-roledescription="carousel" aria-label="Featured projects"
      onKeyDown={e => {
        if (e.key === 'Enter' && e.target === e.currentTarget.querySelector('.orbit-track')) {
          e.currentTarget.querySelector<HTMLAnchorElement>('.orbit-active')?.click();
          return;
        }
        const delta = e.key === 'Home' ? -index : e.key === 'End' ? count - 1 - index
          : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : null;
        if (delta === null || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        // The first and last images are adjacent on the loop.
        move(Math.abs(delta) > count / 2 ? delta - Math.sign(delta) * count : delta);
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
          const photo = <MediaPreview entry={project} variant="feature" sizes="(max-width: 700px) min(74vw, 49svh), (max-width: 900px) min(48vw, 52svh), min(35vw, 56svh, 472px)" eager={!offset}/>;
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
        <span className="orbit-caption" aria-live="polite" aria-atomic="true">
          <span className="orbit-count">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <a key={current.slug} href={`/projects/${current.slug}/`}>{current.title} <ArrowRight aria-hidden="true"/></a>
        </span>
        <button type="button" className="icon-control" aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft/></button>
        <button type="button" className="icon-control" aria-label="Next project" onClick={() => move(1)}><ArrowRight/></button>
      </div>
    </div>}
  </section>;
}
