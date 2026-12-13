import { ContactLinks } from './JournalShell';
import { email } from './CopyAction';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react';

import { LanguageLoop } from './LanguageLoop';
import { Orbit } from './Orbit';
import type { Post, Project } from '../types';
import { MediaPreview } from './MediaPreview';

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function RecentWriting({ posts }: { posts: Post[] }) {
  return <section className="landing-writing" aria-labelledby="writing-title">
    <div className="journal-section-heading"><h2 id="writing-title">Recent writing</h2><a className="journal-link" href="/blog/">All Posts <ArrowRight aria-hidden="true" /></a></div>
    <div className="landing-posts">
      {posts.slice(0, 3).map(post => <article key={post.slug}>
        <a className="journal-post-link" href={`/blog/${post.slug}/`}>
          {post.media && <div className="journal-post-image"><MediaPreview entry={post} sizes="(max-width: 700px) min(24vw, 144px), clamp(100px, 11vw, 150px)" /></div>}
          <div><time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time><h3>{post.title}</h3>{post.slug === '2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal' && <p className="journal-post-recognition">Recognized by CERT-In for responsible disclosure</p>}</div>
        </a>
      </article>)}
    </div>
  </section>;
}

export function Home({ projects, posts }: { projects: Project[]; posts: Post[] }) {
  return <div className="landing">
    <Orbit projects={projects} />
    <LanguageLoop />
    <RecentWriting posts={posts} />
    <section className="landing-background" aria-labelledby="background-title">
      <h2 id="background-title">From Kerala<br/>Based in the UAE</h2>
      <div><p>I started out making websites. Two of my early projects were for my school.</p><a className="journal-link" href="/about/">More about me <ArrowRight aria-hidden="true" /></a></div>
    </section>
    <section id="contact" className="landing-contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <a className="contact-email" href={'mailto:' + email}>{email} <ArrowUpRight aria-hidden="true" /></a>
      <div className="landing-socials"><ContactLinks/></div>
    </section>
  </div>;
}
