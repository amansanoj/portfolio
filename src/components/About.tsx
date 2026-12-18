import { formatDate } from '../lib/date';
import { Activity } from './Activity';

export function About() {
  return <article className="about-page journal-page">
    <div className="about-intro">
      <div className="about-opening">
        <h1>I’m Aman</h1>
        <p className="about-lead">I built my first websites at 12. These days I’m just as likely to be wiring up a button for my Mac as I am to be working on a web app.</p>
      </div>
      <section className="education-entry">
        <h2>Education</h2>
        <p className="education-institution">University of Wollongong in Dubai</p>
        <p>Bachelor of Computer Science (Cyber Security)</p>
        <p className="study-period">Sep 2026 – 2029 (expected)</p>
      </section>
    </div>

    <div className="about-content">
      <Activity/>
      <section aria-labelledby="about-background">
        <h2 id="about-background">Background</h2>
        <ol className="chapters">
          <li>
            <h3>Building for my school</h3>
            <p>A classmate and I started Falak.me while we were still in school. We built <a href="/projects/gardenx/">GardenX</a> so people could order produce from our school farm.</p>
            <p>With <a href="/projects/falak-academy/">Falak Academy</a>, we gave teachers a place to publish courses and track lesson progress.</p>
          </li>
          <li>
            <h3>From the browser to the workbench</h3>
            <p>I built <a href="/projects/tether/">Tether</a> so friends could watch videos together and keep playback in sync.</p>
            <p>At my desk, I wanted physical controls for things I do on my Mac. <a href="/projects/macro-pad/">Macro Pad</a> lets me assign Mac shortcuts to four physical buttons. I listen to music while I work, so I built <a href="/projects/cardputer-now-playing/">a pocket-sized remote</a> to control playback. Away from programming, I like playing chess.</p>
          </li>
        </ol>
      </section>
      <section aria-labelledby="about-disclosure">
        <h2 id="about-disclosure">Security disclosure</h2>
        <div className="chapters">
          <h3><a href="/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/">Recognized by CERT-In</a></h3>
          <p className="study-period">Responsible disclosure · <time dateTime="2026-06-02">{formatDate('2026-06-02')}</time></p>
          <p>I’m studying computer science with a focus on cybersecurity. I came across an authorization flaw while checking my own exam application.</p>
          <p>CBSE’s post-result services portal let me see another student’s personal information. I reported it to CBSE and CERT-In, then independently verified the fix. CERT-In, India’s national computer emergency response team, formally recognized the report.</p>
          <p><a className="journal-link" href="/blog/2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal/">Read the disclosure timeline</a></p>
        </div>
      </section>
    </div>
  </article>;
}
