import { Activity } from './Activity';

export function About() {
  return <article className="about-page journal-page">
    <div className="about-intro">
      <div className="about-opening">
        <p className="about-kicker">Kerala <span aria-hidden="true">→</span> Dubai</p>
        <h1>I’m Aman</h1>
      </div>
      <div>
        <p className="about-lead">I started making websites when I was 12. I write here about the software and electronics projects I work on.</p>
      </div>
    </div>

    <div className="about-content">
      <Activity/>
      <section aria-labelledby="about-background">
        <h2 id="about-background">Background</h2>
        <ol className="chapters">
          <li>
            <h3>Projects at school</h3>
            <p>In school, I co-founded Falak.me with a classmate. One of our projects was <a href="/projects/gardenx/">GardenX</a>, an ordering app for the school farm.</p>
            <p>Another was <a href="/projects/falak-academy/">Falak Academy</a>, which gave the school a place to publish courses and keep track of lesson progress.</p>
          </li>
          <li>
            <h3>Software and hardware</h3>
            <p>My projects include <a href="/projects/tether/">Tether</a>, a watch-party app, and <a href="/projects/macro-pad/">Macro Pad</a>, a set of physical buttons I can assign to actions on a Mac. I play chess and listen to music outside programming. I also built <a href="/projects/cardputer-now-playing/">a pocket-sized remote</a> for music playing on my Mac.</p>
          </li>
          <li>
            <h3>Education</h3>
            <p className="study-period">Bachelor of Computer Science (Cyber Security) · Started September 2026 · Expected completion in 2029</p>
            <p>I study at the University of Wollongong in Dubai. I’ve written about <a href="/blog/2026-05-22-reporting-an-authorization-bug-in-the-cbse-pvr-portal/">reporting an authorization bug</a> I found while checking an exam application.</p>
          </li>
        </ol>
      </section>
    </div>
  </article>;
}
