import { Activity } from './Activity';

export function About() {
  return <article className="about-page journal-page">
    <div className="about-intro">
      <div className="about-opening">
        <p className="about-kicker">Kerala <span aria-hidden="true">→</span> Dubai</p>
        <h1>I’m Aman</h1>
      </div>
      <div>
        <p className="about-lead">I started making websites at 12. Today I’m a part-time developer studying Computer Science and Cyber Security at the University of Wollongong in Dubai.</p>
      </div>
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
