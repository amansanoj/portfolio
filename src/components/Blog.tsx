import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, MagnifyingGlass } from '@phosphor-icons/react';
import type { Post } from '../types';
import { HtmlContent } from './HtmlContent';
import { EntryNavigation } from './EntryNavigation';
import { MediaPreview } from './MediaPreview';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dateLabel = (date: string) => dateFormat.format(new Date(date));

function PostByline({ post }: { post: Post }) {
  return <div className="post-byline journal-meta">
    <time className="post-date" dateTime={post.date}>{dateLabel(post.date)}</time>
    <span>{post.readingMinutes} min read</span>
  </div>;
}

export function BlogDirectory({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = posts.filter(post =>
    [post.title, post.summary, dateLabel(post.date)].join(' ').toLowerCase().includes(term),
  );
  return <section className="blog-collection journal-page">
    <div className="collection-heading">
      <div>
        <h1>Blog</h1>
        <p>Notes on security, software, and the things I learn while building.</p>
      </div>
      {posts.length > 0 && <div className="article-search">
        <MagnifyingGlass aria-hidden="true" size={20}/>
        <input type="search" aria-label="Search posts" placeholder="Search posts"
          value={query} onChange={event => setQuery(event.currentTarget.value)}/>
        <span role="status">{results.length} {results.length === 1 ? 'post' : 'posts'}</span>
      </div>}
    </div>
    {results.length ? <ul className="article-index">
      {results.map((post, index) => <li key={post.slug} className="article-index-entry post-entry" data-illustrated={Boolean(post.media)}>
        {post.media && <figure><MediaPreview entry={post} eager={index === 0} enlarge sizes={index === 0 ? '(max-width: 650px) 100vw, (max-width: 1200px) 55vw, 630px' : '(max-width: 650px) 105px, 230px'}/></figure>}
        <div className="article-index-text">
          <PostByline post={post}/>
          <h2><a href={`/blog/${post.slug}/`}>{post.title} <ArrowUpRight aria-hidden="true"/></a></h2>
          <p className="post-summary">{post.summary}</p>
        </div>
      </li>)}
    </ul> : <p>{term ? 'No matching posts. Try another title or date.' : 'No posts yet.'}</p>}
  </section>;
}

export function PostPage({ post, posts }: { post: Post; posts: Post[] }) {
  return <article className="journal-article journal-page">
    <div className="article-heading">
      <a className="journal-back" href="/blog/"><ArrowLeft aria-hidden="true"/> All Posts</a>
      <PostByline post={post}/>
      <h1>{post.title}</h1>
    </div>
    {post.media && <figure className="article-frontispiece">
      <MediaPreview entry={post} variant="feature" eager enlarge sizes="(max-width: 1000px) 100vw, 900px"/>
    </figure>}
    <div className="post-body"><HtmlContent html={post.content} blog/></div>
    <EntryNavigation entries={posts} slug={post.slug} section="blog"/>
  </article>;
}
