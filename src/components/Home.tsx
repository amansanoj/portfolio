import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react';

import { LanguageLoop } from './LanguageLoop';
import { Orbit } from './Orbit';
import type { Post, Project } from '../types';
import { MediaPreview, projectTransition } from './MediaPreview';

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

const selected = [
  ['macro-pad', 'Four Bluetooth keys that adapt to the active Mac app.'],
  ['tether', 'Synchronized playback and chat for watch parties.'],
  ['neon-os', 'An Apple Home bridge for Bluetooth lighting.'],
  ['cardputer-now-playing', 'A pocket display and keyboard remote for Apple Music.'],
] as const;

function SelectedWork({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<string>(selected[0][0]);
  return <section id="projects" className="landing-work" aria-labelledby="projects-title">
    <div className="journal-section-heading">
      <h2 id="projects-title">Selected builds</h2>
      <a className="journal-link" href="/projects/">All Projects <ArrowRight aria-hidden="true" /></a>
    </div>
    <div className="build-index">
      {selected.map(([slug, description]) => {
        const project = projects.find(item => item.slug === slug);
        if (!project) return null;
        return <a key={slug} href={`/projects/${slug}/`} className="build-entry"
          data-active={slug === active} onFocus={() => setActive(slug)}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setActive(slug); }}>
          <span className="build-picture" aria-hidden="true" style={projectTransition(project)}>
            <MediaPreview entry={project} variant="feature" sizes="(max-width: 760px) 28vw, (max-width: 1440px) 48vw, 680px" />
          </span>
          <div>
            <h3>{project.title}</h3>
            <p>{description}</p>
          </div>
          <ArrowUpRight aria-hidden="true" />
        </a>;
      })}
    </div>
  </section>;
}

function RecentWriting({ posts }: { posts: Post[] }) {
  return <section className="landing-writing" aria-labelledby="writing-title">
    <div className="journal-section-heading"><h2 id="writing-title">Recent writing</h2><a className="journal-link" href="/blog/">All Posts <ArrowRight aria-hidden="true" /></a></div>
    <div className="landing-posts">
      {posts.slice(0, 3).map(post => <article key={post.slug}>
        <a className="journal-post-link" href={`/blog/${post.slug}/`}>
          {post.media && <div className="journal-post-image"><MediaPreview entry={post} sizes="(max-width: 700px) min(26vw, 160px), 200px" /></div>}
          <div><time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time><h3>{post.title}</h3></div>
        </a>
      </article>)}
    </div>
  </section>;
}

export function Home({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <div className="landing">
    <Orbit projects={projects} />
    <LanguageLoop />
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
