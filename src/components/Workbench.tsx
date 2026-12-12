import { useRef, useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowUpRight, Cpu, Keyboard, Play, MusicNotes, GithubLogo, LinkedinLogo } from '@phosphor-icons/react';
import type { Project } from '../types';
import { MediaPreview, projectTransition } from './MediaPreview';
import { HeadingShine } from './reactbits/HeadingShine';
import { LanguageLoop as TechnologyBand } from './LanguageLoop';
import './workbench.css';

const slots = [
  { slug: 'macro-pad', Icon: Keyboard, label: 'Macro Pad' },
  { slug: 'tether', Icon: Play, label: 'Tether' },
  { slug: 'neon-os', Icon: Cpu, label: 'NeonOS' },
  { slug: 'cardputer-now-playing', Icon: MusicNotes, label: 'Cardputer' },
];

// React Bits Magnet Lines attract field and Tilted Card, sampled on pointer
// input only. The plane and the keybed share one coordinate system.
function orient(event: PointerEvent<HTMLDivElement>, reset = false) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = event.currentTarget;
  const bounds = root.getBoundingClientRect();
  const x = reset ? .5 : (event.clientX - bounds.left) / bounds.width;
  const y = reset ? .5 : (event.clientY - bounds.top) / bounds.height;
  root.style.setProperty('--yaw', (x - .5) * 18 + 'deg');
  root.style.setProperty('--pitch', (.5 - y) * 12 + 'deg');
  root.querySelectorAll<HTMLElement>('.flux i').forEach((line, i) => {
    const angle = Math.atan2((y - Math.floor(i / 22) / 15) * bounds.height, (x - i % 22 / 21) * bounds.width);
    line.style.transform = reset ? '' : `rotate(${angle}rad)`;
  });
}

function Console({ projects }: { projects: Project[] }) {
  const items = slots.flatMap(slot => {
    const project = projects.find(p => p.slug === slot.slug);
    return project?.media ? [{ ...slot, project }] : [];
  });
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex(item => item.slug === 'neon-os')));
  const drag = useRef<number | null>(null);
  if (!items.length) return null;
  const { project } = items[index];
  const step = (delta: number) => setIndex(i => (i + items.length + delta) % items.length);
  return <div className="console-stage" onPointerMove={orient} onPointerLeave={event => orient(event, true)}>
    <div className="flux" aria-hidden="true">{Array.from({length: 352}, (_, i) => <i key={i}/>)}</div>
    <div className="console-body">
      <div className="console-screen">
        <div className="photo-stage" onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }} onPointerUp={event => {
          if (drag.current !== null && Math.abs(event.clientX - drag.current) > 36) step(event.clientX < drag.current ? 1 : -1);
          drag.current = null;
        }} onLostPointerCapture={() => { drag.current = null; }}>
          <figure key={project.slug} className="photo-print" data-active="true" style={projectTransition(project)}>
            <MediaPreview entry={project} variant="feature" eager sizes="(max-width: 800px) 80vw, (max-width: 1350px) 39vw, 540px"/>
          </figure>
        </div>
        <div className="photo-caption" aria-live="polite">
          <span>0{index + 1} / 0{items.length}</span>
          <a href={`/projects/${project.slug}/`}>{project.title} <ArrowUpRight aria-hidden="true"/></a>
        </div>
      </div>
      <div className="keybed" role="group" aria-label="Select a project" onKeyDown={event => {
        const delta = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
        if (!delta) return;
        event.preventDefault();
        const focused = Array.from(event.currentTarget.children).findIndex(key => key === event.target);
        const next = (focused + delta + items.length) % items.length;
        setIndex(next);
        event.currentTarget.querySelectorAll('button')[next].focus();
      }}>
        {items.map(({slug, Icon, label}, i) => <button key={slug} type="button" aria-label={`Show ${label}`}
          aria-pressed={index === i} onClick={() => setIndex(i)}>
          <span><Icon weight="duotone" aria-hidden="true"/>{label}</span>
        </button>)}
      </div>
    </div>
  </div>;
}

export function Workbench({ projects }: { projects: Project[] }) {
  return <>
    <section className="workbench" aria-labelledby="name">
      <div className="identity">
        <h1 id="name"><HeadingShine>Aman Sanoj</HeadingShine></h1>
        <p>I write software and build things with electronics.</p>
        <div className="work-actions">
          <a href="#projects">Explore projects <ArrowDown aria-hidden="true"/></a>
          <a href="/about/">About me <ArrowUpRight aria-hidden="true"/></a>
        </div>
        <div className="landing-socials">
          <a href="https://github.com/amansanoj"><GithubLogo aria-hidden="true"/>GitHub</a>
          <a href="https://www.linkedin.com/in/amansanoj"><LinkedinLogo aria-hidden="true"/>LinkedIn</a>
        </div>
      </div>
      <Console projects={projects}/>
    </section>
    <TechnologyBand/>
  </>;
}
