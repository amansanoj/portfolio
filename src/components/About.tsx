import { Activity } from './Activity';
import { useState } from 'react';
import type { Project } from '../types';
import { ArrowUpRight } from '@phosphor-icons/react';
import { MediaPreview } from './MediaPreview';

export function About({ projects }: { projects: Project[] }) {
  const captions: Record<string, string> = {
    'cardputer-now-playing': 'My Mac sends the album art to this little screen. The keyboard sends playback commands back.',
    'macro-pad': 'I built four Bluetooth switches whose jobs change with the app I’m using on my Mac.',
    'neon-os': 'I put an ESP32 between Apple Home and a Bluetooth light so they could talk to each other.',
  };
  const workbench = ['cardputer-now-playing', 'macro-pad', 'neon-os']
    .map(slug => projects.find(project => project.slug === slug))
    .filter((project): project is Project => Boolean(project?.media?.original));
  const [selected, setSelected] = useState(0);
  const project = workbench[selected];
  return <article className="about-page journal-page">
    <div className="about-intro">
      <div className="about-opening">
        <p className="about-kicker">Kerala <span aria-hidden="true">→</span> Dubai</p>
        <h1>I’m Aman<span>.</span></h1>
        <p className="about-lead">I started making websites at 12. Now my code controls a Bluetooth light and puts the song I’m playing on a tiny screen.</p>
        <p>I’m a part-time developer from Kerala, studying Computer Science and Cyber Security at the University of Wollongong in Dubai.</p>
      </div>
      {project && <figure className="about-feature">
        <MediaPreview key={project.slug} entry={project} eager enlarge sizes="(max-width: 740px) 95vw, (max-width: 1200px) 38vw, 460px"/>
        <figcaption>
          <div aria-live="polite" aria-atomic="true">
            <a href={`/projects/${project.slug}/`}>{project.title} <ArrowUpRight aria-hidden="true"/></a>
            <span>{captions[project.slug]}</span>
          </div>
          <div className="workbench-selector" role="group" aria-label="Workbench photographs">
            {workbench.map((entry, index) => <button key={entry.slug} type="button"
              aria-label={`${String(index + 1).padStart(2, '0')} Show ${entry.title}`} aria-pressed={index === selected}
              onClick={() => setSelected(index)}>
              <MediaPreview entry={entry} sizes="76px"/>
            </button>)}
          </div>
        </figcaption>
      </figure>}
    </div>

    <div className="about-content">
      <Activity/>
      <section aria-labelledby="about-background">
        <h2 id="about-background">How I got here</h2>
        <ol className="chapters">
          <li>
            <h3>At the school farm</h3>
            <p>Our school farm kept orders, stock and payments in paper ledgers. AbdulRahman Maniar and I built <a href="/projects/gardenx/">GardenX</a> so the people taking orders and selling produce at the counter could use the same records.</p>
            <p>We also built <a href="/projects/falak-academy/">Falak Academy</a> for teachers and students to publish their own courses. Both projects taught me to watch how people work before deciding what to build.</p>
          </li>
          <li>
            <h3>From websites to hardware</h3>
            <p>I got into backend systems, native apps and electronics. For <a href="/projects/tether/">Tether</a>, I worked on keeping everyone in a watch party in sync. For <a href="/projects/macro-pad/">Macro Pad</a>, I had to decide which parts belonged on the ESP32 and which belonged on the Mac.</p>
          </li>
          <li>
            <h3>Cyber Security in Dubai</h3>
            <p className="study-period">Bachelor of Computer Science, Cyber Security · 2026–2029</p>
            <p>I’m studying Cyber Security at the University of Wollongong in Dubai. I write about what I learn, including <a href="/blog/2026-05-22-reporting-an-authorization-bug-in-the-cbse-pvr-portal/">how I reported an authorization bug</a> while checking my exam application.</p>
            <p>Outside of programming, I play chess and listen to music. The music made its way back into my code with <a href="/projects/cardputer-now-playing/">a pocket-sized Apple Music controller</a>.</p>
          </li>
        </ol>
      </section>
    </div>
  </article>;
}
