import { formatDate } from '../lib/date';
import { ArrowRight } from '@phosphor-icons/react';

import { LanguageLoop } from './LanguageLoop';
import { Orbit } from './Orbit';
import type { Post, Project } from '../types';

function RecentWriting({ posts }: { posts: Post[] }) {
  return <section className="landing-writing" aria-labelledby="writing-title">
    <div className="journal-section-heading"><h2 id="writing-title">Recent writing</h2><a className="journal-link" href="/blog/">All posts <ArrowRight aria-hidden="true" /></a></div>
    <div className="landing-posts">
      {posts.slice(0, 3).map(post => <article key={post.slug}>
        <a className="journal-post-link" href={`/blog/${post.slug}/`}>
          <div><time dateTime={post.date}>{formatDate(post.date)}</time><h3>{post.title}</h3>{post.slug === '2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal' && <p className="journal-post-recognition">Recognized by CERT-In for responsible disclosure</p>}</div>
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
      <div><p>I study computer science in Dubai. I write about the things I build here, including what happens when the hardware and software don’t quite agree.</p><a className="journal-link" href="/about/">More about me <ArrowRight aria-hidden="true" /></a></div>
    </section>
  </div>;
}
