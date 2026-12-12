import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, GithubLogo, LinkedinLogo } from '@phosphor-icons/react';
import type { Project } from '../types';
import { VariableProximity } from './reactbits/VariableProximity';
import { MediaPreview, projectTransition } from './MediaPreview';

const sequence = ['cardputer-now-playing', 'neon-os', 'tether', 'terminal-portfolio', 'macro-pad'];

export function Orbit({ projects }: { projects: Project[] }) {
  const slides = sequence.flatMap(slug => projects.filter(p => p.slug === slug && p.media));
  const [index, select] = useState(0);
  const origin = useRef<{ x: number; y: number; time: number; width: number; reduced: boolean } | null>(null);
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
          origin.current = {
            x: e.clientX, y: e.clientY, time: e.timeStamp,
            width: e.currentTarget.querySelector<HTMLElement>('.orbit-slide')!.offsetWidth,
            reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
          };
        }}
        onPointerMove={e => {
          const start = origin.current;
          if (!start || !e.isPrimary || !e.buttons) return;
          const dx = e.clientX - start.x;
          if (!dragged.current) {
            if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(e.clientY - start.y)) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            dragged.current = true;
          }
          if (!start.reduced) {
            const progress = Math.max(-1, Math.min(1, dx / (start.width * .94)));
            e.currentTarget.style.setProperty('--swipe', String(progress));
          }
        }}
        onPointerCancel={e => {
          origin.current = null;
          e.currentTarget.style.removeProperty('--swipe');
        }}
        onPointerUp={e => {
          const start = origin.current;
          if (!start || !e.isPrimary) return;
          const dx = e.clientX - start.x;
          const distance = Math.abs(dx);
          const flick = distance > 20 && distance / Math.max(1, e.timeStamp - start.time) > .45;
          if (dragged.current && (flick || distance > Math.min(64, start.width * .16))) {
            move(dx < 0 ? 1 : -1);
          }
          origin.current = null;
          e.currentTarget.style.removeProperty('--swipe');
        }}
        onClickCapture={e => {
          if (dragged.current && e.detail) { e.preventDefault(); e.stopPropagation(); }
        }}>
        {slides.map((project, i) => {
          const half = Math.floor(count / 2);
          const offset = (i - index + half + count) % count - half;
          const photo = <MediaPreview entry={project} variant="feature" sizes="(max-width: 700px) 74vw, (max-width: 900px) 48vw, (max-width: 1500px) 35vw, 540px" eager={!offset}/>;
          return <div className="orbit-slide" key={project.slug} data-position={offset} inert={Math.abs(offset) > 1} onDragStart={e => e.preventDefault()}>
            {offset ? <button type="button" tabIndex={-1} aria-label={'Show ' + project.title} onClick={() => select(i)}>{photo}</button>
              : <a className="orbit-active" style={projectTransition(project)} href={`/projects/${project.slug}/`} aria-label={project.title}>{photo}</a>}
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
