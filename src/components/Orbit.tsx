import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, GithubLogo, LinkedinLogo } from '@phosphor-icons/react';
import type { Project } from '../types';
import { VariableProximity } from './reactbits/VariableProximity';
import { MediaPreview, projectTransition } from './MediaPreview';

const sequence = ['cardputer-now-playing', 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];

export function Orbit({ projects }: { projects: Project[] }) {
  const slides = sequence.flatMap(slug => projects.filter(p => p.slug === slug && p.media));
  const [index, select] = useState(0);
  const origin = useRef<number | null>(null);
  const dragged = useRef(false);
  const count = slides.length;
  const current = slides[index];
  const move = (delta: number) => select(i => (i + delta + count) % count);

  return <section className="orbit" aria-labelledby="name">
    <h1 id="name" aria-label="Aman Sanoj"><VariableProximity text="Aman Sanoj"/></h1>
    <p>I write software and build things with electronics.</p>
    <div className="orbit-links">
      <a href="#projects">Explore projects <ArrowDown/></a>
      <a href="https://github.com/amansanoj" aria-label="GitHub"><GithubLogo weight="fill"/><span>GitHub</span></a>
      <a href="https://www.linkedin.com/in/amansanoj" aria-label="LinkedIn"><LinkedinLogo weight="fill"/><span>LinkedIn</span></a>
    </div>
    {current && <div className="orbit-gallery" role="region" aria-roledescription="carousel" aria-label="Featured projects"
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
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          dragged.current = false;
          origin.current = e.clientX;
        }}
        onPointerMove={e => {
          if (origin.current === null || !e.isPrimary || !e.buttons) return;
          const dx = e.clientX - origin.current;
          if (Math.abs(dx) > 7) {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragged.current = true;
            e.currentTarget.style.setProperty('--drag', Math.max(-100, Math.min(100, dx * .6)) + 'px');
          }
        }}
        onPointerCancel={e => {
          origin.current = null;
          e.currentTarget.style.removeProperty('--drag');
        }}
        onPointerUp={e => {
          if (origin.current === null) return;
          const dx = e.clientX - origin.current;
          if (Math.abs(dx) > 35) move(dx < 0 ? 1 : -1);
          origin.current = null;
          e.currentTarget.style.removeProperty('--drag');
        }}
        onClickCapture={e => {
          if (dragged.current && e.detail) { e.preventDefault(); e.stopPropagation(); }
        }}>
        {slides.map((project, i) => {
          const half = Math.floor(count / 2);
          const offset = (i - index + half + count) % count - half;
          const photo = <MediaPreview entry={project} variant="feature" sizes="(max-width: 700px) 78vw, (max-width: 900px) 51vw, (max-width: 1500px) 36vw, 540px" eager={!offset}/>;
          return <div className="orbit-slide" key={project.slug} data-position={offset} inert={Math.abs(offset) > 1} onDragStart={e => e.preventDefault()}>
            {offset ? <button type="button" tabIndex={-1} aria-label={'Show ' + project.title} onClick={() => select(i)}>{photo}</button>
              : <a className="orbit-active" style={projectTransition(project)} href={`/projects/${project.slug}/`} aria-label={project.title}>{photo}</a>}
          </div>;
        })}
      </div>
      <div className="orbit-controls">
        <button type="button" aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft/></button>
        <span aria-live="polite" aria-atomic="true"><a href={`/projects/${current.slug}/`}>{current.title} <ArrowUpRight/></a></span>
        <button type="button" aria-label="Next project" onClick={() => move(1)}><ArrowRight/></button>
      </div>
    </div>}
  </section>;
}
