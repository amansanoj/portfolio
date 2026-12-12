import { ArrowDown, ArrowRight, ArrowUpRight } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { VariableProximity } from './reactbits/VariableProximity';
import type { Post, Project } from '../types';
import { ViewableImage } from './ImageViewer';
import { MediaPreview, projectTransition } from './MediaPreview';

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function CaseLink({ project }: { project: Project }) {
  return <a className="journal-link" href={`/projects/${project.slug}/`}>
    Read the {project.title} case study <ArrowRight aria-hidden="true" />
  </a>;
}

function PhotoHero({ projects }: { projects: Project[] }) {
  const photographs = ['neon-os', 'cardputer-now-playing'].flatMap(slug =>
    projects.filter(project => project.slug === slug && project.media?.original));
  const [selected, select] = useState(0);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const active = photographs[selected];
  function release() {
    drag.current = null;
    gallery.current?.style.removeProperty('--drag');
    gallery.current?.removeAttribute('data-dragging');
  }
  return <section className="photo-hero" aria-labelledby="name">
    <h1 id="name" aria-label="Aman Sanoj"><VariableProximity text="Aman Sanoj" /></h1>
    <div className="photo-hero-body">
      <div className="photo-intro">
        <p>I write software and build things with electronics.</p>
        <a href="#projects" className="journal-link">Explore projects <ArrowDown aria-hidden="true" /></a>
        <a href="/about/" className="journal-link">About me <ArrowRight aria-hidden="true" /></a>
      </div>
      {active && <div className="photo-gallery">
        <div className="photo-stage" ref={gallery}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (start?.id !== event.pointerId) return;
            const offset = event.clientX - start.x;
            if (Math.abs(offset) < 6 || Math.abs(event.clientY - start.y) > Math.abs(offset)) return;
            event.currentTarget.dataset.dragging = 'true';
            event.currentTarget.style.setProperty('--drag', String(Math.max(-1, Math.min(1, offset / 250))));
          }}
          onPointerUp={event => {
            const start = drag.current;
            const distance = start && event.clientX - start.x;
            if (start?.id === event.pointerId && distance && Math.abs(distance) > 35 && Math.abs(distance) > Math.abs(event.clientY - start.y)) {
              select((selected + (distance > 0 ? -1 : 1) + photographs.length) % photographs.length);
            }
            release();
          }} onLostPointerCapture={release} onPointerCancel={release}>
          {photographs.map((project, index) => <figure key={project.slug} aria-hidden={index !== selected}
            style={projectTransition(project)} className="journal-plate photo-print" data-active={index === selected}>
            <MediaPreview entry={project} variant="feature" eager={index === 0} sizes="(max-width: 720px) 79vw, (max-width: 1400px) 52vw, 730px" />
          </figure>)}
        </div>
        <div className="photo-caption">
          <div aria-live="polite"><a href={`/projects/${active.slug}/`}> {active.title} <ArrowUpRight aria-hidden="true" /></a></div>
          <span className="photo-hint" aria-hidden="true">Drag to browse</span>
          <fieldset><legend>Select project photograph</legend>
            {photographs.map((project, index) => <button key={project.slug} type="button"
              aria-label={`${String(index + 1).padStart(2, '0')} Show ${project.title} photograph`} aria-pressed={index === selected}
              onClick={() => select(index)}>{String(index + 1).padStart(2, '0')}</button>)}
          </fieldset>
        </div>
      </div>}
    </div>
  </section>;
}

function ProfileComparison({ project }: { project: Project }) {
  const sizes = '(max-width: 780px) 94vw, (max-width: 1350px) 63vw, 820px';
  const base = `/projects/${project.slug}/`;
  return <fieldset className="journal-comparison">
    <legend>Active application profile</legend>
    <div className="journal-comparison-grid">
      <input id="profile-default" className="journal-choice" type="radio" name="profile" defaultChecked />
      <label htmlFor="profile-default">Default</label>
      <figure className="journal-profile">
        <MediaPreview entry={project} variant="feature" enlarge sizes={sizes} className="landing-cover" />
        <figcaption>Key 1 launches Safari with the default assignment.</figcaption>
      </figure>
      <input id="profile-editor" className="journal-choice" type="radio" name="profile" />
      <label htmlFor="profile-editor">VSCodium</label>
      <figure className="journal-profile">
        <ViewableImage thumbnail className="landing-cover" src={`${base}profiles-640.webp`}
          srcSet={`${base}profiles-640.webp 640w, ${base}profiles-960.webp 960w, ${base}profiles-1440.webp 1440w`}
          sizes={sizes} fullSrc={`${base}profiles.png`} width={640} height={360} loading="lazy"
          alt="VSCodium profile overriding Key 1 to open the Macro Pad issue tracker" />
        <figcaption>With VSCodium active, the same key opens the project’s issue tracker.</figcaption>
      </figure>
    </div>
  </fieldset>;
}

function SelectedWork({ projects }: { projects: Project[] }) {
  const find = (slug: string) => projects.find(project => project.slug === slug);
  const macro = find('macro-pad'), tether = find('tether'), neon = find('neon-os');
  return <section id="projects" className="landing-work" aria-labelledby="projects-title">
    <div className="journal-section-heading"><h2 id="projects-title">Project notes</h2><a className="journal-link" href="/projects/">All Projects <ArrowRight aria-hidden="true" /></a></div>
    {macro && <article className="landing-feature feature-macro-pad">
      <div className="journal-story-copy">
        <p className="journal-meta">ESP32 · CoreBluetooth · SwiftUI</p>
        <h3><a href="/projects/macro-pad/">Macro Pad</a></h3>
        <p>Four switches report their presses over Bluetooth. The Mac looks up the active application and decides what each press does.</p>
        <CaseLink project={macro} />
      </div>
      <ProfileComparison project={macro} />
    </article>}
    <div className="journal-pair">
      {tether && <article className="landing-feature feature-tether">
        <figure className="journal-story-media">
          <MediaPreview entry={tether} variant="feature" enlarge className="landing-cover" sizes="(max-width: 700px) 94vw, (max-width: 1350px) 52vw, 690px" />
          <figcaption>The watch room pairs a shared playback timeline with chat.</figcaption>
        </figure>
        <div className="journal-story-copy">
          <p className="journal-meta">TypeScript · WebSockets · HLS</p>
          <h3><a href="/projects/tether/">Tether</a></h3>
          <p>Each player reports its position to one server clock. Tether compares the timestamps and adjusts playback speed to bring a room back in sync.</p>
          <CaseLink project={tether} />
        </div>
      </article>}
      {neon && <article className="landing-feature feature-neon-os">
        <div className="journal-story-copy">
          <p className="journal-meta">C++ · HomeSpan · NimBLE</p>
          <h3><a href="/projects/neon-os/">NeonOS</a></h3>
          <p>An ESP32 translates Apple Home’s power, brightness, and color settings into Bluetooth commands. A small OLED shows the requested state on the board.</p>
        </div>
        <figure className="journal-story-media">
          <MediaPreview entry={neon} variant="feature" enlarge className="landing-cover" sizes="(max-width: 700px) 94vw, (max-width: 1350px) 39vw, 500px" />
          <figcaption className="journal-signal"><span>Apple Home</span><span aria-hidden="true">→</span><span>ESP32</span><span aria-hidden="true">→</span><span>BLE light</span></figcaption>
        </figure>
        <CaseLink project={neon} />
      </article>}
    </div>
  </section>;
}

function RecentWriting({ posts }: { posts: Post[] }) {
  return <section className="landing-writing" aria-labelledby="writing-title">
    <div className="journal-section-heading"><h2 id="writing-title">Recent writing</h2><a className="journal-link" href="/blog/">All Posts <ArrowRight aria-hidden="true" /></a></div>
    <div className="landing-posts">
      {posts.slice(0, 3).map(post => <article key={post.slug}>
        <a className="journal-post-link" href={`/blog/${post.slug}/`}>
          {post.media && <div className="journal-post-image"><MediaPreview entry={post} sizes="(max-width: 700px) 116px, (max-width: 1350px) 31vw, 400px" /></div>}
          <div><time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time><h3>{post.title}</h3></div>
        </a>
      </article>)}
    </div>
  </section>;
}

export function Home({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <div className="landing">
    <PhotoHero projects={projects} />
    <SelectedWork projects={projects} />
    <RecentWriting posts={posts} />
    <section className="landing-background" aria-labelledby="background-title">
      <h2 id="background-title">From Kerala.<br/>Based in the UAE.</h2>
      <div><p>I started programming at 12 with websites. Today I build native apps, web services, and electronics while studying Cyber Security at the University of Wollongong in Dubai.</p><a className="journal-link" href="/about/">More about me <ArrowRight aria-hidden="true" /></a></div>
    </section>
    <section id="contact" className="landing-contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <a className="contact-email" href="mailto:me@amansanoj.com">me@amansanoj.com <ArrowUpRight aria-hidden="true" /></a>
      <div className="landing-socials"><a href="https://github.com/amansanoj">GitHub <ArrowUpRight aria-hidden="true" /></a><a href="https://www.linkedin.com/in/amansanoj">LinkedIn <ArrowUpRight aria-hidden="true" /></a></div>
    </section>
  </div>;
}
