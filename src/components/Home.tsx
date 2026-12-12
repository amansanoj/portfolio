import { ArrowDown, ArrowRight, ArrowUpRight } from '@phosphor-icons/react';
import type { CSSProperties } from 'react';
import type { Post, Project } from '../types';
import { ViewableImage } from './ImageViewer';
import { MediaPreview } from './MediaPreview';

const editions = [
  {
    slug: 'neon-os',
    discipline: 'Embedded systems',
    caption: 'Apple Home to a Bluetooth light, through an ESP32.',
  },
  {
    slug: 'macro-pad',
    discipline: 'Native applications',
    caption: 'Four physical switches, configured in a native macOS app.',
  },
  {
    slug: 'tether',
    discipline: 'Networked systems',
    caption: 'A shared playback clock for a room of independent players.',
  },
];

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function CaseLink({ project }: { project: Project }) {
  return <a className="journal-link" href={`/projects/${project.slug}/`} aria-label={`Read the ${project.title} case study`}>
    Read case study <ArrowRight aria-hidden="true" />
  </a>;
}

function ProjectIndex({ projects }: { projects: Project[] }) {
  const entries = editions.flatMap(edition => {
    const project = projects.find(item => item.slug === edition.slug);
    return project ? [{ ...edition, project }] : [];
  });
  if (!entries.length) return null;
  return <fieldset className="journal-index">
    <legend>Selected projects</legend>
    <div className="journal-index-grid">
      {entries.map(({ project, discipline, caption }, index) => {
        const id = `figure-${project.slug}`;
        return <div className="journal-index-entry" key={id} style={{ '--figure-index': index + 1 } as CSSProperties}>
          <input id={id} className="journal-choice" type="radio" name="selected-project" defaultChecked={index === 0} />
          <label htmlFor={id} className="journal-index-choice">
            <span className="journal-index-meta">{discipline}</span>
            <span className="journal-index-name">{project.title}</span>
            <ArrowRight aria-hidden="true" />
          </label>
          <figure className="journal-plate">
            <a className="journal-plate-link" href={`/projects/${project.slug}/`} aria-label={`Explore ${project.title}`}>
              <MediaPreview entry={project} variant="feature" eager={index === 0} sizes="(max-width: 700px) 94vw, (max-width: 1350px) 62vw, 810px" />
            </a>
            <figcaption><span>{caption}</span><a href={`/projects/${project.slug}/`} aria-label={`Open ${project.title} case study`}>Case study <ArrowRight aria-hidden="true" /></a></figcaption>
          </figure>
        </div>;
      })}
    </div>
  </fieldset>;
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
          <div className="journal-post-image"><MediaPreview entry={post} sizes="(max-width: 700px) 116px, (max-width: 1350px) 31vw, 400px" /></div>
          <div><time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time><h3>{post.title}</h3></div>
        </a>
      </article>)}
    </div>
  </section>;
}

export function Home({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <div className="landing">
    <section className="journal-opening" aria-labelledby="name">
      <div><h1 id="name">Aman Sanoj</h1><a href="/about/" className="journal-link">About me <ArrowRight aria-hidden="true" /></a></div>
      <div className="journal-intro"><p>I write software and build things with electronics.</p><a href="#projects" className="journal-link">Explore projects <ArrowDown aria-hidden="true" /></a></div>
    </section>
    <ProjectIndex projects={projects} />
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
